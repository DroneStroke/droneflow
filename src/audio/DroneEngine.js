import * as Tone from "tone";
import { getFrequency } from "../data/notes";

export class DroneEngine {
  constructor() {
    this.voices = [];

    this.attentionEnabled = false;
    this.dropoutsPerMinute = 6;
    this.maxSilence = 10;
    this.fadeSpeed = 0.5;

    this.dropoutTimer = null;
    this.restoreTimer = null;
    this.attentionGeneration = 0;
    this.startGeneration = 0;
    this.visibilityPaused = false;

    this.onDropoutStateChange = null;
  }

  async start(
    primaryNote,
    primaryOctave,
    secondaryEnabled,
    secondaryNote,
    secondaryOctave,
    harmonicLevels
  ) {
    const generation = ++this.startGeneration;

    await Tone.start();

    if (generation !== this.startGeneration) return;

    this.stop({ invalidateStart: false });

    this.createVoice(primaryNote, primaryOctave, harmonicLevels);

    if (secondaryEnabled) {
      this.createVoice(secondaryNote, secondaryOctave, harmonicLevels);
    }

    if (this.attentionEnabled && !this.visibilityPaused) {
      this.startAttentionTraining();
    }
  }

  createVoice(note, octave, harmonicLevels) {
    const baseFrequency = getFrequency(note, octave);

    harmonicLevels.forEach((level, index) => {
      const harmonic = index + 1;
      const osc = new Tone.Oscillator({
        frequency: baseFrequency * harmonic,
        type: "sine",
      });

      const gain = new Tone.Gain(level / 100);

      osc.connect(gain);
      gain.toDestination();
      osc.start();

      this.voices.push({
        note,
        octave,
        harmonic,
        osc,
        gain,
        targetLevel: level / 100,
      });
    });
  }

  updateAttentionSettings({
    enabled,
    rate,
    maxSilence,
    fadeSpeed,
  }) {
    this.attentionEnabled = enabled;
    this.dropoutsPerMinute = rate;
    this.maxSilence = maxSilence;
    this.fadeSpeed = fadeSpeed;

    if (enabled && this.voices.length > 0 && !this.visibilityPaused) {
      this.restartAttentionTraining();
    } else {
      this.stopAttentionTraining();
    }
  }

  restartAttentionTraining() {
    this.stopAttentionTraining();

    if (!this.visibilityPaused && this.voices.length > 0) {
      this.startAttentionTraining();
    }
  }

  startAttentionTraining() {
    this.stopAttentionTraining();

    const generation = ++this.attentionGeneration;

    const scheduleNext = () => {
      if (
        generation !== this.attentionGeneration ||
        !this.attentionEnabled ||
        this.visibilityPaused ||
        this.voices.length === 0
      ) {
        return;
      }

      const safeRate = Math.max(0.01, this.dropoutsPerMinute);
      const meanInterval = (60 / safeRate) * 1000;
      const nextDropout = meanInterval * (0.5 + Math.random());

      this.dropoutTimer = setTimeout(() => {
        if (
          generation !== this.attentionGeneration ||
          this.visibilityPaused ||
          !this.attentionEnabled ||
          this.voices.length === 0
        ) {
          return;
        }

        this.mute();
        this.onDropoutStateChange?.(true);

        const silence =
          500 + Math.random() * Math.max(0, this.maxSilence) * 1000;

        this.restoreTimer = setTimeout(() => {
          if (generation !== this.attentionGeneration || this.visibilityPaused) {
            return;
          }

          this.restore();
          this.onDropoutStateChange?.(false);

          if (this.attentionEnabled) {
            scheduleNext();
          }
        }, silence);
      }, nextDropout);
    };

    scheduleNext();
  }

  stopAttentionTraining() {
    ++this.attentionGeneration;

    if (this.dropoutTimer !== null) {
      clearTimeout(this.dropoutTimer);
      this.dropoutTimer = null;
    }

    if (this.restoreTimer !== null) {
      clearTimeout(this.restoreTimer);
      this.restoreTimer = null;
    }
  }

  pauseForVisibility() {
    if (this.visibilityPaused) return;

    this.visibilityPaused = true;
    this.stopAttentionTraining();
  }

  resumeFromVisibility() {
    if (!this.visibilityPaused) return;

    this.visibilityPaused = false;

    if (this.attentionEnabled && this.voices.length > 0) {
      this.startAttentionTraining();
    }
  }

  mute() {
    this.voices.forEach((voice) => {
      voice.gain.gain.rampTo(0, this.fadeSpeed);
    });
  }

  restore() {
    this.voices.forEach((voice) => {
      voice.gain.gain.rampTo(voice.targetLevel, this.fadeSpeed);
    });
  }

  updateHarmonic(harmonic, value) {
    this.voices
      .filter((v) => v.harmonic === harmonic)
      .forEach((v) => {
        v.targetLevel = value / 100;
        v.gain.gain.rampTo(v.targetLevel, 0.05);
      });
  }

  updateFrequencies(
    primaryNote,
    primaryOctave,
    secondaryEnabled,
    secondaryNote,
    secondaryOctave
  ) {
    let voiceIndex = 0;

    const applyVoice = (note, octave) => {
      const base = getFrequency(note, octave);

      for (let h = 1; h <= 5; h++) {
        const voice = this.voices[voiceIndex];

        if (!voice) return;

        voice.note = note;
        voice.octave = octave;
        voice.osc.frequency.rampTo(base * h, 0.2);
        voiceIndex++;
      }
    };

    applyVoice(primaryNote, primaryOctave);

    if (secondaryEnabled) {
      applyVoice(secondaryNote, secondaryOctave);
    }
  }

  stop({ invalidateStart = true } = {}) {
    if (invalidateStart) {
      ++this.startGeneration;
    }

    this.stopAttentionTraining();
    this.visibilityPaused = false;

    this.voices.forEach((voice) => {
      voice.osc.stop();
      voice.osc.dispose();
      voice.gain.dispose();
    });

    this.voices = [];
  }

  dispose() {
    this.stop();
    this.onDropoutStateChange = null;
  }
}
