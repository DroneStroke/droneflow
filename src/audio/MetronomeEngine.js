import * as Tone from "tone";

export class MetronomeEngine {
  constructor() {
    this.interval = null;
    this.muted = false;
    this.bpm = 80;
    this.beatsPerMeasure = 4;
    this.volume = 15;
    this.beat = 0;
    this.synth = null;
    this.output = null;
    this.running = false;
    this.visibilityPaused = false;

    this.onBeat = null;
  }

  ensureAudio() {
    if (this.synth) return;

    this.output = new Tone.Gain(this.volume / 100).toDestination();
    this.synth = new Tone.Synth({
      oscillator: { type: "sine" },
      envelope: {
        attack: 0.001,
        decay: 0.05,
        sustain: 0,
        release: 0.01,
      },
    }).connect(this.output);
  }

  mute() {
    this.muted = true;
  }

  unmute() {
    this.muted = false;
  }

  start(bpm, beatsPerMeasure, volume = 15) {
    this.stop();

    this.bpm = bpm;
    this.beatsPerMeasure = beatsPerMeasure;
    this.volume = volume;
    this.beat = 0;
    this.running = true;
    this.visibilityPaused = false;

    this.ensureAudio();
    this.output.gain.rampTo(volume / 100, 0.01);
    this.scheduleInterval();
  }

  scheduleInterval() {
    if (!this.running || this.visibilityPaused) return;

    const intervalMs = 60000 / this.bpm;

    this.interval = setInterval(() => {
      if (!this.running || this.visibilityPaused) return;

      if (this.onBeat) {
        this.onBeat(this.beat);
      }

      if (!this.muted && this.synth) {
        const clickFrequency =
          this.beatsPerMeasure === 1
            ? 1200
            : this.beat === 0
              ? 1600
              : 1000;

        this.synth.triggerAttackRelease(clickFrequency, 0.05);
      }

      this.beat =
        (this.beat + 1) % this.beatsPerMeasure;
    }, intervalMs);
  }

  updateVolume(volume) {
    this.volume = volume;

    if (this.output) {
      this.output.gain.rampTo(volume / 100, 0.01);
    }
  }

  pauseForVisibility() {
    if (!this.running || this.visibilityPaused) return;

    this.visibilityPaused = true;
    this.clearInterval();
  }

  resumeFromVisibility() {
    if (!this.running || !this.visibilityPaused) return;

    this.visibilityPaused = false;
    this.ensureAudio();
    this.scheduleInterval();
  }

  clearInterval() {
    if (this.interval !== null) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  stop() {
    this.clearInterval();
    this.running = false;
    this.visibilityPaused = false;
    this.muted = false;
  }

  dispose() {
    this.stop();

    this.synth?.dispose();
    this.output?.dispose();

    this.synth = null;
    this.output = null;
  }
}
