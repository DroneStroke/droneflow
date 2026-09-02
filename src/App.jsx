import { useEffect, useRef, useState } from "react";

import { DroneEngine } from "./audio/DroneEngine";
import { MetronomeEngine } from "./audio/MetronomeEngine";

import DroneControls from "./components/DroneControls";
import HarmonicsPanel from "./components/HarmonicsPanel";
import AttentionTrainingPanel from "./components/AttentionTrainingPanel";
import MetronomePanel from "./components/MetronomePanel";
import StatusIndicator from "./components/StatusIndicator";

import { NOTES } from "./data/notes";

export default function App() {
  const droneRef = useRef(new DroneEngine());
  const metroRef = useRef(new MetronomeEngine());

  const [running, setRunning] = useState(false);

  const [dropoutActive, setDropoutActive] =
    useState(false);

  const [darkMode, setDarkMode] =
    useState(true);


  // Primary drone

  const [primaryNote, setPrimaryNote] =
    useState("G");

  const [primaryOctave, setPrimaryOctave] =
    useState(3);

  // Secondary drone

  const [secondaryEnabled, setSecondaryEnabled] =
    useState(false);

  const [secondaryNote, setSecondaryNote] =
    useState("D");

  const [secondaryOctave, setSecondaryOctave] =
    useState(3);

  // Harmonics

  const [harmonics, setHarmonics] =
    useState([
      100,
      40,
      20,
      10,
      5,
    ]);

  // Attention training

  const [attentionEnabled, setAttentionEnabled] =
    useState(true);

  const [dropoutRate, setDropoutRate] =
    useState(6);

  const [maxSilence, setMaxSilence] =
    useState(10);

  const [fadeSpeed, setFadeSpeed] =
    useState(0.5);

  // Metronome

  const [metronomeEnabled, setMetronomeEnabled] =
    useState(true);

  const [
    metronomeDuringDropout,
    setMetronomeDuringDropout
  ] = useState(true);

const [
  metronomeVolume,
  setMetronomeVolume
] = useState(15);

  const [bpm, setBpm] =
    useState(80);

  const [beatsPerMeasure, setBeatsPerMeasure] =
    useState(4);

const [pulse, setPulse] =
  useState(false);

const [downbeat, setDownbeat] =
  useState(false);

useEffect(() => {

  metroRef.current.onBeat =
    (beat) => {

      setDownbeat(
        beat === 0 &&
        beatsPerMeasure !== 1
      );

      setPulse(true);

      setTimeout(() => {
        setPulse(false);
        setDownbeat(false);
      }, 80);

    };

}, [beatsPerMeasure]);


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
        DroneFlow
      </h1>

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

      <div
        style={{
          display: "flex",
          gap: 10,
          marginTop: 20,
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
    </div>
  );
}