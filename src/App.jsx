import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";

import { DroneEngine } from "./audio/DroneEngine";
import { MetronomeEngine } from "./audio/MetronomeEngine";

import DroneControls from "./components/DroneControls";
import HarmonicsPanel from "./components/HarmonicsPanel";
import AttentionTrainingPanel from "./components/AttentionTrainingPanel";
import MetronomePanel from "./components/MetronomePanel";
import StatusIndicator from "./components/StatusIndicator";

import { NOTES } from "./data/notes";


const DEFAULT_SETTINGS = {
  darkMode: true,
  primaryNote: "G",
  primaryOctave: 3,
  secondaryEnabled: false,
  secondaryNote: "D",
  secondaryOctave: 3,
  harmonics: [100, 40, 20, 10, 5],
  attentionEnabled: true,
  dropoutRate: 6,
  maxSilence: 10,
  fadeSpeed: 0.5,
  metronomeEnabled: true,
  metronomeDuringDropout: true,
  metronomeVolume: 15,
  bpm: 80,
  beatsPerMeasure: 4,
};

// Module-level settings survive App unmount/remount during in-app navigation,
// but reset naturally when the page is fully refreshed and the module is reloaded.
let currentSettings = {
  ...DEFAULT_SETTINGS,
  harmonics: [...DEFAULT_SETTINGS.harmonics],
};

function useAppSetting(key) {
  const [value, setValue] = useState(() =>
    Array.isArray(currentSettings[key])
      ? [...currentSettings[key]]
      : currentSettings[key]
  );

  const updateValue = (nextValue) => {
    setValue((previousValue) => {
      const resolvedValue =
        typeof nextValue === "function"
          ? nextValue(previousValue)
          : nextValue;

      currentSettings[key] = Array.isArray(resolvedValue)
        ? [...resolvedValue]
        : resolvedValue;

      return resolvedValue;
    });
  };

  return [value, updateValue];
}

export default function App() {
  const droneRef = useRef(new DroneEngine());
  const metroRef = useRef(new MetronomeEngine());

  const [running, setRunning] = useState(false);

  const [dropoutActive, setDropoutActive] =
    useState(false);

  const [darkMode, setDarkMode] =
    useAppSetting("darkMode");


  // Primary drone

  const [primaryNote, setPrimaryNote] =
    useAppSetting("primaryNote");

  const [primaryOctave, setPrimaryOctave] =
    useAppSetting("primaryOctave");

  // Secondary drone

  const [secondaryEnabled, setSecondaryEnabled] =
    useAppSetting("secondaryEnabled");

  const [secondaryNote, setSecondaryNote] =
    useAppSetting("secondaryNote");

  const [secondaryOctave, setSecondaryOctave] =
    useAppSetting("secondaryOctave");

  // Harmonics

  const [harmonics, setHarmonics] =
    useAppSetting("harmonics");

  // Attention training

  const [attentionEnabled, setAttentionEnabled] =
    useAppSetting("attentionEnabled");

  const [dropoutRate, setDropoutRate] =
    useAppSetting("dropoutRate");

  const [maxSilence, setMaxSilence] =
    useAppSetting("maxSilence");

  const [fadeSpeed, setFadeSpeed] =
    useAppSetting("fadeSpeed");

  // Metronome

  const [metronomeEnabled, setMetronomeEnabled] =
    useAppSetting("metronomeEnabled");

  const [
    metronomeDuringDropout,
    setMetronomeDuringDropout
  ] = useAppSetting("metronomeDuringDropout");

const [
  metronomeVolume,
  setMetronomeVolume
] = useAppSetting("metronomeVolume");

  const [bpm, setBpm] =
    useAppSetting("bpm");

  const [beatsPerMeasure, setBeatsPerMeasure] =
    useAppSetting("beatsPerMeasure");

const [pulse, setPulse] =
  useState(false);

const [downbeat, setDownbeat] =
  useState(false);

useEffect(() => {
  let pulseTimer = null;

  metroRef.current.onBeat = (beat) => {
    setDownbeat(beat === 0 && beatsPerMeasure !== 1);
    setPulse(true);

    if (pulseTimer !== null) {
      clearTimeout(pulseTimer);
    }

    pulseTimer = setTimeout(() => {
      setPulse(false);
      setDownbeat(false);
      pulseTimer = null;
    }, 80);
  };

  return () => {
    if (pulseTimer !== null) {
      clearTimeout(pulseTimer);
    }
  };
}, [beatsPerMeasure]);

// Keep Web Audio and timers in sync with browser/app lifecycle.
useEffect(() => {
  const handleVisibilityChange = async () => {
    if (document.hidden) {
      droneRef.current.pauseForVisibility();
      metroRef.current.pauseForVisibility();
      return;
    }

    try {
      if (Tone.context.state !== "running") {
        await Tone.context.resume();
      }
    } catch {
      // The next user interaction can resume the context if the browser requires it.
    }

    if (!running) return;

    droneRef.current.resumeFromVisibility();
    metroRef.current.resumeFromVisibility();
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}, [running]);

// Dispose audio resources when the app component is unloaded.
useEffect(() => {
  return () => {
    droneRef.current.dispose();
    metroRef.current.dispose();
  };
}, []);


  // -----------------------------
  // Live frequency updates
  // -----------------------------

  useEffect(() => {
    if (!running) return;

    droneRef.current.updateFrequencies(
      primaryNote,
      primaryOctave,
      secondaryEnabled,
      secondaryNote,
      secondaryOctave
    );
  }, [
    primaryNote,
    primaryOctave,
    secondaryNote,
    secondaryOctave,
    running,
  ]);

  // -----------------------------
  // Rebuild voices when
  // secondary drone enabled/disabled
  // -----------------------------

  useEffect(() => {
    if (!running) return;

    const rebuildDrone = async () => {

      droneRef.current.onDropoutStateChange =
        handleDropoutState;

      droneRef.current.stop();

      await droneRef.current.start(
        primaryNote,
        primaryOctave,
        secondaryEnabled,
        secondaryNote,
        secondaryOctave,
        harmonics
      );
    };

    rebuildDrone();

  }, [secondaryEnabled]);

  // -----------------------------
  // Live attention-training updates
  // -----------------------------

  useEffect(() => {

    droneRef.current.updateAttentionSettings({
      enabled: attentionEnabled,
      rate: dropoutRate,
      maxSilence,
      fadeSpeed,
    });

  }, [
    attentionEnabled,
    dropoutRate,
    maxSilence,
    fadeSpeed,
  ]);

  // -----------------------------
  // Live metronome updates
  // -----------------------------
useEffect(() => {

  if (!running) return;

  metroRef.current.stop();

  if (metronomeEnabled) {

    metroRef.current.start(
      bpm,
      beatsPerMeasure,
      metronomeVolume
    );

  }

}, [
  bpm,
  beatsPerMeasure,
  metronomeEnabled,
  metronomeVolume,
  running,
]);


  // -----------------------------
  // Harmonics
  // -----------------------------

  const updateHarmonic = (
    index,
    value
  ) => {

    const updated = [...harmonics];

    updated[index] = value;

    setHarmonics(updated);

    droneRef.current.updateHarmonic(
      index + 1,
      value
    );

  };

  // -----------------------------
  // Dropout callback
  // -----------------------------

  const handleDropoutState = (
    state
  ) => {

    setDropoutActive(state);

if (!metronomeDuringDropout) {

  if (state) {

    metroRef.current.mute();

  } else {

    metroRef.current.unmute();

  }

}

  };

  // -----------------------------
  // Start
  // -----------------------------

  const startAudio = async () => {

    droneRef.current.onDropoutStateChange =
      handleDropoutState;

    await droneRef.current.start(
      primaryNote,
      primaryOctave,
      secondaryEnabled,
      secondaryNote,
      secondaryOctave,
      harmonics
    );

    if (metronomeEnabled) {

      metroRef.current.unmute();

    }

    setRunning(true);

  };

  // -----------------------------
  // Stop
  // -----------------------------

  const stopAudio = () => {

    droneRef.current.stop();

    metroRef.current.mute();

    setDropoutActive(false);

    setRunning(false);

  };

const theme = darkMode
  ? {
      background: "#121212",
      text: "#ffffff",
      panel: "#1e1e1e",
      border: "#444444",
    }
  : {
      background: "#f5f5f5",
      text: "#111111",
      panel: "#ffffff",
      border: "#cccccc",
    };

const averageIntervalSeconds =
  (60 / dropoutRate).toFixed(1);

  return (
<div
  style={{
    maxWidth: 900,
    margin: "0 auto",
    padding: 30,
    fontFamily:
      "Arial, sans-serif",
    background:
      theme.background,
    color:
      theme.text,
    minHeight: "100vh",
  }}
>
      <h1
        style={{
          textAlign: "center",
        }}
      >
        Dronestreak
      </h1>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 10,
          marginBottom: 20,
        }}
      >
        <button
          onClick={startAudio}
          disabled={running}
          style={{
            padding:
              "10px 20px",
          }}
        >
          Start
        </button>

        <button
          onClick={stopAudio}
          disabled={!running}
          style={{
            padding:
              "10px 20px",
          }}
        >
          Stop
        </button>
      </div>

<div
  style={{
    marginBottom: 20,
  }}
>
  <label>
    <input
      type="checkbox"
      checked={darkMode}
      onChange={(e) =>
        setDarkMode(
          e.target.checked
        )
      }
    />
    {" "}
    Dark Mode
  </label>
</div>

      <StatusIndicator
        running={running}
        dropoutActive={dropoutActive}
      />

<div
  style={{
    display: "flex",
    justifyContent: "center",
    marginTop: 15,
    marginBottom: 15,
  }}
>
  <div
    style={{
      width: 30,
      height: 30,
      borderRadius: "50%",

      background:
        pulse
          ? downbeat
            ? "#ff4444"
            : "#00ff66"
          : "#555555",

      transition:
        "all 0.08s ease",

      transform:
        pulse
          ? "scale(1.4)"
          : "scale(1)",

      boxShadow:
        pulse
          ? downbeat
            ? "0 0 20px rgba(255,0,0,0.8)"
            : "0 0 20px rgba(0,255,100,0.8)"
          : "none",
    }}
  />
</div>

      <DroneControls
        primaryNote={primaryNote}
        primaryOctave={primaryOctave}
        setPrimaryNote={setPrimaryNote}
        setPrimaryOctave={setPrimaryOctave}
      />

      <hr />

      <h2>Secondary Drone</h2>

      <label>
        <input
          type="checkbox"
          checked={secondaryEnabled}
          onChange={(e) =>
            setSecondaryEnabled(
              e.target.checked
            )
          }
        />
        {" "}
        Enable Secondary Note
      </label>

      <div
        style={{
          marginTop: 12,
        }}
      >
        <select
          value={secondaryNote}
          disabled={!secondaryEnabled}
          onChange={(e) =>
            setSecondaryNote(
              e.target.value
            )
          }
        >
          {NOTES.map((note) => (
            <option
              key={note}
              value={note}
            >
              {note}
            </option>
          ))}
        </select>

        <select
          value={secondaryOctave}
          disabled={!secondaryEnabled}
          onChange={(e) =>
            setSecondaryOctave(
              Number(
                e.target.value
              )
            )
          }
          style={{
            marginLeft: 10,
          }}
        >
          {[1, 2, 3, 4, 5, 6, 7].map(
            (octave) => (
              <option
                key={octave}
                value={octave}
              >
                {octave}
              </option>
            )
          )}
        </select>
      </div>

      <hr />

      <HarmonicsPanel
        harmonics={harmonics}
        onChange={updateHarmonic}
      />

      <hr />

      <AttentionTrainingPanel
        enabled={attentionEnabled}
        setEnabled={setAttentionEnabled}
        rate={dropoutRate}
        setRate={setDropoutRate}
        maxSilence={maxSilence}
        setMaxSilence={setMaxSilence}
        fadeSpeed={fadeSpeed}
        setFadeSpeed={setFadeSpeed}
      />

<div
  style={{
    border:
      `1px solid ${theme.border}`,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    marginBottom: 12,
    background:
      theme.panel,
  }}
>
  <strong>
    Dropout Statistics
  </strong>

  <div>
    Average Dropouts:
    {" "}
    {dropoutRate}
    {" "}
    per minute
  </div>

  <div>
    Average Interval:
    {" "}
    {averageIntervalSeconds}
    {" "}
    seconds
  </div>

  <div>
    Maximum Silence:
    {" "}
    {maxSilence}
    {" "}
    seconds
  </div>

  <div>
    Fade Speed:
    {" "}
    {fadeSpeed.toFixed(1)}
    {" "}
    seconds
  </div>
</div>

      <hr />

<MetronomePanel
  enabled={metronomeEnabled}
  setEnabled={setMetronomeEnabled}
  bpm={bpm}
  setBpm={setBpm}
  beatsPerMeasure={beatsPerMeasure}
  setBeats={setBeatsPerMeasure}
  volume={metronomeVolume}
  setVolume={setMetronomeVolume}
/>

      <div
        style={{
          marginTop: 20,
          marginBottom: 20,
        }}
      >
        <label>
          <input
            type="checkbox"
            checked={metronomeDuringDropout}
            onChange={(e) =>
              setMetronomeDuringDropout(
                e.target.checked
              )
            }
          />
          {" "}
          Keep metronome running during
          dropouts
        </label>
      </div>

      <hr />

    </div>
  );
}