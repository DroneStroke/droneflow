import * as Tone from "tone";

export class MetronomeEngine {
  constructor() {
    this.interval = null;
    this.muted = false;

    // Optional callback fired on every beat
    // Example:
    // metroRef.current.onBeat = (beat) => {}
    this.onBeat = null;
  }

  mute() {
    this.muted = true;
  }

  unmute() {
    this.muted = false;
  }

  start(
    bpm,
    beatsPerMeasure,
    volume = 15
  ) {
    this.stop();

    let beat = 0;

    const intervalMs =
      60000 / bpm;

    this.interval =
      setInterval(() => {

        // Fire visual callback
        if (this.onBeat) {
          this.onBeat(beat);
        }

        // Continue counting even while muted
        if (this.muted) {

          beat++;

          if (
            beat >= beatsPerMeasure
          ) {
            beat = 0;
          }

          return;
        }

        const clickFrequency =
          beatsPerMeasure === 1
            ? 1200
            : beat === 0
              ? 1600
              : 1000;

        const osc =
          new Tone.Oscillator({
            frequency:
              clickFrequency,
            type: "sine",
          });

        const gain =
          new Tone.Gain(
            volume / 100
          );

        osc.connect(gain);
        gain.toDestination();

        osc.start();

        gain.gain.setValueAtTime(
          volume / 100,
          Tone.now()
        );

        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          Tone.now() + 0.05
        );

        osc.stop("+0.05");

        beat++;

        if (
          beat >= beatsPerMeasure
        ) {
          beat = 0;
        }

      }, intervalMs);
  }

  stop() {

    if (this.interval) {

      clearInterval(
        this.interval
      );

      this.interval = null;
    }

    this.muted = false;
  }
}