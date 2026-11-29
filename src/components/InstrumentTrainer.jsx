import {
  AccidentalSelector,
  OverlayControls,
  CircleOfFifths,
  getOverlayNotes,
  noteName,
  pc
} from "./MusicTheoryTools";
import { useMemo, useState } from "react";

const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const DEGREE_COLORS = [
  "#ef4444",
  "#f59e0b",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
];

const SCALE_MODES = [
  { id: "major", name: "Major (Ionian)", intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: "dorian", name: "Dorian", intervals: [0, 2, 3, 5, 7, 9, 10] },
  { id: "phrygian", name: "Phrygian", intervals: [0, 1, 3, 5, 7, 8, 10] },
  { id: "lydian", name: "Lydian", intervals: [0, 2, 4, 6, 7, 9, 11] },
  { id: "mixolydian", name: "Mixolydian", intervals: [0, 2, 4, 5, 7, 9, 10] },
  { id: "minor", name: "Natural Minor (Aeolian)", intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: "locrian", name: "Locrian", intervals: [0, 1, 3, 5, 6, 8, 10] },
  { id: "harmonic-minor", name: "Harmonic Minor", intervals: [0, 2, 3, 5, 7, 8, 11] },
  { id: "melodic-minor", name: "Melodic Minor", intervals: [0, 2, 3, 5, 7, 9, 11] },
  { id: "major-pentatonic", name: "Major Pentatonic", intervals: [0, 2, 4, 7, 9] },
  { id: "minor-pentatonic", name: "Minor Pentatonic", intervals: [0, 3, 5, 7, 10] },
  { id: "blues", name: "Blues", intervals: [0, 3, 5, 6, 7, 10] },
];

const INSTRUMENTS = {
  guitar: {
    name: "Guitar",
    strings: [
      { name: "E", midi: 40 },
      { name: "A", midi: 45 },
      { name: "D", midi: 50 },
      { name: "G", midi: 55 },
      { name: "B", midi: 59 },
      { name: "E", midi: 64 },
    ],
    positions: 18,
    fretted: true,
  },
  violin: {
    name: "Violin",
    strings: [
      { name: "G", midi: 55 },
      { name: "D", midi: 62 },
      { name: "A", midi: 69 },
      { name: "E", midi: 76 },
    ],
    positions: 24,
    fretted: false,
  },
  mandolin: {
    name: "Mandolin",
    strings: [
      { name: "G", midi: 55 },
      { name: "D", midi: 62 },
      { name: "A", midi: 69 },
      { name: "E", midi: 76 },
    ],
    positions: 20,
    fretted: true,
  },
  doublebass: {
    name: "Double Bass",
    strings: [
      { name: "E", midi: 28 },
      { name: "A", midi: 33 },
      { name: "D", midi: 38 },
      { name: "G", midi: 43 },
    ],
    positions: 24,
    fretted: false,
  },
};

const DEFAULT_DEGREES = [1, 3, 5, 7];

function pitchClass(midi) {
  return ((midi % 12) + 12) % 12;
}

function buildScale(root, mode) {
  const rootIndex = NOTES.indexOf(root);
  return mode.intervals.map((interval, index) => ({
    degree: index + 1,
    pitchClass: (rootIndex + interval) % 12,
    note: NOTES[(rootIndex + interval) % 12],
  }));
}

function buildMidiMap(instrument, scalePitchClasses) {
  const locations = [];
  instrument.strings.forEach((string, stringIndex) => {
    for (let position = 0; position <= instrument.positions; position += 1) {
      const midi = string.midi + position;
      const pc = pitchClass(midi);
      const scale = scalePitchClasses.get(pc);
      if (scale) {
        locations.push({
          stringIndex,
          position,
          midi,
          pitchClass: pc,
          ...scale,
        });
      }
    }
  });
  return locations;
}

function frequencyLabel(midi) {
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTES[pitchClass(midi)]}${octave}`;
}

function NoteStaff({ selectedNotes, darkMode, clef }) {
  const treble = clef === "treble";
  const width = Math.max(520, 100 + selectedNotes.length * 62);
  const staffY = treble ? 48 : 136;
  const notePositions = treble
    ? { C: 82, D: 77, E: 72, F: 67, G: 62, A: 57, B: 52 }
    : { C: 150, D: 145, E: 140, F: 135, G: 130, A: 125, B: 120 };

  const order = selectedNotes.map((note) => ({
    ...note,
    letter: note.note[0],
  }));

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${width} 205`}
      role="img"
      aria-label={`${treble ? "Treble" : "Bass"} clef notation`}
      style={{ display: "block", minWidth: width > 700 ? 700 : undefined }}
    >
      {[0, 1, 2, 3, 4].map((line) => (
        <line
          key={line}
          x1="70"
          x2={width - 28}
          y1={staffY + line * 10}
          y2={staffY + line * 10}
          stroke={darkMode ? "#777" : "#555"}
          strokeWidth="1"
        />
      ))}
      <text
        x="22"
        y={staffY + 33}
        fontSize="48"
        fontFamily="serif"
        fill={darkMode ? "#f3f4f6" : "#111827"}
      >
        {treble ? "𝄞" : "𝄢"}
      </text>
      {order.map((note, index) => {
        const x = 92 + index * 58;
        const y = notePositions[note.letter] ?? staffY + 20;
        const color = DEGREE_COLORS[(note.degree - 1) % DEGREE_COLORS.length];
        return (
          <g key={`${note.degree}-${index}`}>
            <circle cx={x} cy={y} r="7" fill={color} />
            <text
              x={x}
              y={y - 13}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={darkMode ? "#f3f4f6" : "#111827"}
            >
              {note.note}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Fingerboard({ instrument, locations, overlayLocations = [], darkMode }) {
  const stringCount = instrument.strings.length;
  const stringGap = 64;
  const left = 54;
  const top = 44;
  const cellHeight = 48;
  const boardLeft = left - 24;
  const boardTop = top - 28;
  const boardWidth = boardLeft + (stringCount - 1) * stringGap + 52;
  const boardHeight = boardTop + instrument.positions * cellHeight + 30;
  const lineColor = darkMode ? "#5b6472" : "#a1a1aa";
  const textColor = darkMode ? "#f8fafc" : "#111827";
  const muted = darkMode ? "#a1a1aa" : "#52525b";

  return (
    <div className="fingerboard-vertical-wrap">
      <svg
        viewBox={`0 0 ${boardWidth} ${boardHeight}`}
        width="100%"
        role="img"
        aria-label={`${instrument.name} ${instrument.fretted ? "fretboard" : "fingerboard"}, vertical orientation`}
        style={{ display: "block", maxWidth: "520px", margin: "0 auto" }}
      >
        <rect
          x={boardLeft}
          y={boardTop}
          width={boardWidth - boardLeft - 20}
          height={instrument.positions * cellHeight + 8}
          rx="10"
          fill={darkMode ? "#242832" : "#efe9dc"}
          stroke={lineColor}
        />

        {Array.from({ length: instrument.positions + 1 }, (_, position) => {
          const y = top - 28 + position * cellHeight;
          const strokeWidth = position === 0 ? 4 : instrument.fretted ? 2 : 1;
          return (
            <g key={`position-${position}`}>
              <line
                x1={boardLeft}
                x2={boardWidth - 20}
                y1={y}
                y2={y}
                stroke={lineColor}
                strokeWidth={strokeWidth}
              />
              {position > 0 && (
                <text x="22" y={y + 4} textAnchor="middle" fontSize="11" fill={muted}>
                  {position}
                </text>
              )}
            </g>
          );
        })}

        {instrument.strings.map((string, index) => {
          const x = left + index * stringGap;
          return (
            <g key={`${string.name}-${index}`}>
              <line
                x1={x}
                x2={x}
                y1={top - 28}
                y2={top - 28 + instrument.positions * cellHeight + 8}
                stroke={darkMode ? "#d4d4d8" : "#71717a"}
                strokeWidth={index < 2 ? 2.4 : 2}
              />
              <text x={x} y="20" textAnchor="middle" fontSize="15" fontWeight="700" fill={textColor}>
                {string.name}
              </text>
              <text x={x} y="38" textAnchor="middle" fontSize="9" fill={muted}>
                {index === 0 ? "lowest" : index === stringCount - 1 ? "highest" : ""}
              </text>
            </g>
          );
        })}

        <text x={boardLeft} y="8" fontSize="11" fill={muted} fontWeight="700">
          {instrument.fretted ? "Nut / open string" : "Open string / nut"}
        </text>

        {locations.map((location) => {
          const x = left + location.stringIndex * stringGap;
          const y = location.position === 0
            ? top - 16
            : top - 28 + (location.position - 0.5) * cellHeight;
          const color = DEGREE_COLORS[(location.degree - 1) % DEGREE_COLORS.length];
          return (
            <g key={`${location.stringIndex}-${location.position}`}>
              <circle cx={x} cy={y} r="18" fill={color} opacity="0.95" />
              <text x={x} y={y - 1} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
                {location.note}
              </text>
              <text x={x} y={y + 11} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">
                {location.degree}
              </text>
            </g>
          );
        })}
      
        {overlayLocations.map((location, index) => {
          const baseX = left + location.stringIndex * stringGap;
          const baseY = location.position === 0
            ? top - 16
            : top - 28 + (location.position - 0.5) * cellHeight;

          const isSecondary = location.overlayIndex === 0;

          // Primary remains centered. Secondary goes left,
          // tertiary goes right, including shared positions.
          const offset = isSecondary ? -15 : 15;
          const x = baseX + offset;
          const y = baseY + 12;

          const color = DEGREE_COLORS[
            (location.degree - 1) % DEGREE_COLORS.length
          ];

          const markerSize = 12;

          return (
            <g
              key={`overlay-${location.overlayId}-${location.stringIndex}-${location.position}-${index}`}
            >
              {isSecondary ? (
                <rect
                  x={x - markerSize}
                  y={y - markerSize}
                  width={markerSize * 2}
                  height={markerSize * 2}
                  rx="3"
                  fill={color}
                  fillOpacity="0.25"
                  stroke={color}
                  strokeWidth="2"
                />
              ) : (
                <polygon
                  points={`${x},${y - 14} ${x - 14},${y + 12} ${x + 14},${y + 12}`}
                  fill={color}
                  fillOpacity="0.25"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              )}

              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={textColor}
              >
                {location.degree}
              </text>

              <title>
                {`${isSecondary ? "Secondary" : "Tertiary"} overlay: ${location.note}, degree ${location.degree}`}
              </title>
            </g>
          );
        })}</svg>
    </div>
  );
}

function SingleGuide({
  darkMode,
  guideTitle = "Instrument Trainer",
  onRemove,
  instrumentId,
  setInstrumentId,
  keyNote,
  setKeyNote,
  scaleModeId,
  setScaleModeId,
  arpeggioEnabled,
  setArpeggioEnabled,
  selectedDegrees,
  setSelectedDegrees,
}) {
  const [accidentalPreference, setAccidentalPreference] = useState("flats");
  const [overlays, setOverlays] = useState([]);

  const [presetTonic, setPresetTonic] = useState(() => pc(keyNote));
  const [selectedPreset, setSelectedPreset] = useState("");
  const [modifiedPreset, setModifiedPreset] = useState(false);

  const jazzPresets = {
    "V-I": ["V", "I"],
    "I-V": ["I", "V"],
    "VI-I": ["VI", "I"],
    "I-VI": ["I", "VI"],
    "II-V-I": ["II", "V", "I"],
    "I-IV-V": ["I", "IV", "V"]
  };

  const chordDefinitions = {
    I:  { offset: 0, mode: "major" },
    II: { offset: 2, mode: "dorian" },
    IV: { offset: 5, mode: "lydian" },
    V:  { offset: 7, mode: "mixolydian" },
    VI: { offset: 9, mode: "minor" }
  };

  const applyJazzPreset = (preset) => {
    if (!jazzPresets[preset]) return;

    const chords = jazzPresets[preset].map(symbol => {
      const definition = chordDefinitions[symbol];
      return {
        root: NOTES[(pc(presetTonic) + definition.offset) % 12],
        mode: definition.mode
      };
    });

    // Always display the tonic (I) as the primary guide.
    const tonicChord = {
      root: NOTES[pc(presetTonic)],
      mode: "major"
    };

    // Other progression chords become overlays.
    const overlayChords = jazzPresets[preset]
      .filter(symbol => symbol !== "I")
      .map(symbol => {
        const definition = chordDefinitions[symbol];
        return {
          root: NOTES[(pc(presetTonic) + definition.offset) % 12],
          mode: definition.mode
        };
      });

    setKeyNote(tonicChord.root);
    setScaleModeId(tonicChord.mode);
    setArpeggioEnabled(true);
    setSelectedDegrees([1, 3, 5, 7]);

    setOverlays(overlayChords.map((chord, index) => ({
      id: `preset-${Date.now()}-${index}`,
      type: "independent",
      degree: 1,
      root: pc(chord.root),
      modeId: chord.mode,
      enabled: true,
      arpeggio: true,
      degrees: [1, 3, 5, 7]
    })));

    setSelectedPreset(preset);
    setModifiedPreset(false);
  };
  const instrument = INSTRUMENTS[instrumentId];
  const scaleMode = SCALE_MODES.find((mode) => mode.id === scaleModeId) ?? SCALE_MODES[0];

  const scale = useMemo(
    () => buildScale(keyNote, scaleMode),
    [keyNote, scaleMode]
  );


  const displayScale = useMemo(
    () => scale.map(note => ({
      ...note,
      note: noteName(note.pitchClass, accidentalPreference)
    })),
    [scale, accidentalPreference]
  );
  const activeScale = useMemo(
    () => (arpeggioEnabled ? displayScale.filter((note) => selectedDegrees.includes(note.degree)) : displayScale),
    [displayScale, arpeggioEnabled, selectedDegrees]
  );

  const scaleMap = useMemo(() => new Map(displayScale.map((note) => [note.pitchClass, note])), [displayScale]);
  const locations = useMemo(
    () => buildMidiMap(instrument, scaleMap).filter((location) => !arpeggioEnabled || selectedDegrees.includes(location.degree)),
    [instrument, scaleMap, arpeggioEnabled, selectedDegrees]
  );


  const overlayLocations = overlays.flatMap((overlay, overlayIndex) => {
    const notes = getOverlayNotes(
      overlay,
      keyNote,
      scaleModeId,
      accidentalPreference
    );

    const noteMap = new Map(
      notes.map(note => [note.pitchClass, note])
    );

    return buildMidiMap(instrument, noteMap).map(location => ({
      ...location,
      overlayId: overlay.id, overlayIndex
    }));
  });
  const toggleDegree = (degree) => {
    setSelectedDegrees((current) => {
      if (current.includes(degree)) {
        if (current.length === 1) return current;
        return current.filter((item) => item !== degree);
      }
      return [...current, degree].sort((a, b) => a - b);
    });
  };

  return (
    <div className="instrument-page">
      <section className="instrument-controls">
        <div className="section-title-row">
          <div>
            <h2><span className="primary-shape-icon">●</span> {guideTitle}</h2>{onRemove && <button type="button" onClick={onRemove} className="remove-guide">Remove guide</button>}
          </div>
        </div>

        <div className="control-grid">
          <label>
            Instrument
            <select value={instrumentId} onChange={(event) => setInstrumentId(event.target.value)}>
              {Object.entries(INSTRUMENTS).map(([id, value]) => (
                <option key={id} value={id}>{value.name}</option>
              ))}
            </select>
          </label>

          <label>
            Primary chord root
            <select value={pc(keyNote)} onChange={(event) => {
                setKeyNote(NOTES[Number(event.target.value)]);
                if (selectedPreset) setModifiedPreset(true);
              }}>
              {NOTES.map((note) => <option key={note} value={pc(note)}>{noteName(pc(note), accidentalPreference)}</option>)}
            </select>
          </label>

          <label>
            Scale / mode
            <select value={scaleModeId} onChange={(event) => setScaleModeId(event.target.value)}>
              {SCALE_MODES.map((mode) => <option key={mode.id} value={mode.id}>{mode.name}</option>)}
            </select>
          </label>
        </div>

        <div className="jazz-preset-panel">
          <h3>Jazz Progression Presets</h3>
          <div className="jazz-preset-fields">
            <label>
              Tonic / key center
              <select
                value={presetTonic}
                onChange={e => setPresetTonic(Number(e.target.value))}
              >
                {NOTES.map(note => (
                  <option key={note} value={pc(note)}>
                    {noteName(pc(note), accidentalPreference)}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Progression
              <select
                value={selectedPreset}
                onChange={e => applyJazzPreset(e.target.value)}
              >
                <option value="">Custom / select preset</option>
                {modifiedPreset && selectedPreset && (
                  <option value={selectedPreset}>
                    Custom (modified from {selectedPreset.replaceAll("-", " – ")})
                  </option>
                )}
                {Object.keys(jazzPresets).filter(preset => !modifiedPreset || preset !== selectedPreset).map(preset => (
                  <option key={preset} value={preset}>
                    {preset.replaceAll("-", " – ")}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="jazz-preset-description">
            Presets use seventh-chord arpeggios (1–3–5–7).
            Dominant chords default to Mixolydian.
            All chord settings remain editable.
          </p>
        </div>
        <div className="music-extra-controls">
          <AccidentalSelector
            value={accidentalPreference}
            onChange={setAccidentalPreference}
          />
          <OverlayControls
            root={keyNote}
            modeId={scaleModeId}
            preference={accidentalPreference}
            overlays={overlays}
            onChange={setOverlays}
          />
        </div>
        <div className="mode-row">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={arpeggioEnabled}
              onChange={(event) => setArpeggioEnabled(event.target.checked)}
            />
            Show as arpeggio
          </label>
          <span className="selection-summary">
            {arpeggioEnabled ? `${activeScale.length} selected degrees` : `${scale.length} scale degrees`}
          </span>
        </div>

        <div className="degree-picker" aria-label="Scale degree selection">
          {displayScale.map((note) => {
            const selected = !arpeggioEnabled || selectedDegrees.includes(note.degree);
            const color = DEGREE_COLORS[(note.degree - 1) % DEGREE_COLORS.length];
            return (
              <button
                type="button"
                key={note.degree}
                className={`degree-chip ${selected ? "selected" : ""}`}
                style={selected ? { borderColor: color, background: `${color}22` } : undefined}
                onClick={() => arpeggioEnabled && toggleDegree(note.degree)}
                disabled={!arpeggioEnabled}
                aria-pressed={selected}
              >
                <span className="degree-dot" style={{ background: selected ? color : "transparent", borderColor: color }} />
                <span>{note.degree}</span>
                <strong>{note.note}</strong>
              </button>
            );
          })}
        </div>
      </section>

      <section className="instrument-card">
        <div className="instrument-card-heading">
          <div>
            <h3>{instrument.name} {instrument.fretted ? "Fretboard" : "Fingerboard"}</h3>
            <p>{noteName(pc(keyNote), accidentalPreference)} {scaleMode.name}{arpeggioEnabled ? " arpeggio" : " scale"}</p>
          </div>
          <div className="legend">
            {displayScale.map((note) => {
              const color = DEGREE_COLORS[(note.degree - 1) % DEGREE_COLORS.length];
              return (
                <span key={note.degree} className="legend-item">
                  <span className="legend-swatch" style={{ background: color }} />
                  {note.degree}
                </span>
              );
            })}
          </div>
        </div>
        <Fingerboard instrument={instrument} locations={locations} overlayLocations={overlayLocations} darkMode={darkMode} />
      </section>

      <section className="notation-card">
        <h3>Scale / Arpeggio Notation</h3>
        <p className="notation-caption">
          Notes are shown in both clefs; colored labels match the scale-degree colors on the fingerboard.
        </p>
        <div className="staff-stack">
          <NoteStaff selectedNotes={activeScale} darkMode={darkMode} clef="treble" />
          <NoteStaff selectedNotes={activeScale} darkMode={darkMode} clef="bass" />
        </div>
      </section>
    </div>
  );
}


let savedExtraGuides = [];
let nextGuideId = 2;

export default function InstrumentTrainer(props) {
  const [extraGuides, setExtraGuides] = useState(() => savedExtraGuides);

  const changeGuides = (updater) => {
    setExtraGuides(current => {
      const next = updater(current);
      savedExtraGuides = next;
      return next;
    });
  };

  const addGuide = () => {
    changeGuides(current => [
      ...current,
      {
        id: nextGuideId++,
        instrumentId: props.instrumentId,
        keyNote: props.keyNote,
        scaleModeId: props.scaleModeId,
        arpeggioEnabled: props.arpeggioEnabled,
        selectedDegrees: [...props.selectedDegrees],
      },
    ]);
  };

  const updateGuide = (id, field, value) => {
    changeGuides(current =>
      current.map(guide =>
        guide.id === id
          ? {
              ...guide,
              [field]: typeof value === "function"
                ? value(guide[field])
                : value,
            }
          : guide
      )
    );
  };

  const removeGuide = (id) => {
    changeGuides(current => current.filter(guide => guide.id !== id));
  };

  return (
    <div className="multi-trainer">
      <div className="multi-trainer-heading">
        <h2>Instrument Trainer</h2>
        <button type="button" onClick={addGuide} className="add-guide">
          + Add fingerboard guide
        </button>
      </div>

      <p className="multi-trainer-hint">
        Compare scales and arpeggios side by side.
        Each guide has independent settings.
      </p>

      <div className="multi-trainer-grid">
        <div className="multi-trainer-guide">
          <SingleGuide {...props} guideTitle="Guide 1" />
        </div>

        {extraGuides.map((guide, index) => (
          <div className="multi-trainer-guide" key={guide.id}>
            <SingleGuide
              darkMode={props.darkMode}
              guideTitle={`Guide ${index + 2}`}
              onRemove={() => removeGuide(guide.id)}
              instrumentId={guide.instrumentId}
              setInstrumentId={value => updateGuide(guide.id, "instrumentId", value)}
              keyNote={guide.keyNote}
              setKeyNote={value => updateGuide(guide.id, "keyNote", value)}
              scaleModeId={guide.scaleModeId}
              setScaleModeId={value => updateGuide(guide.id, "scaleModeId", value)}
              arpeggioEnabled={guide.arpeggioEnabled}
              setArpeggioEnabled={value => updateGuide(guide.id, "arpeggioEnabled", value)}
              selectedDegrees={guide.selectedDegrees}
              setSelectedDegrees={value => updateGuide(guide.id, "selectedDegrees", value)}
            />
          </div>
        ))}
      </div>
      <CircleOfFifths preference="flats" />
    </div>
  );
}