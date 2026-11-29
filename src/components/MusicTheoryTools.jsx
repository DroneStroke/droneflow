import { useState } from "react";

export const SHARPS = [
  "C","C#","D","D#","E","F",
  "F#","G","G#","A","A#","B"
];

export const FLATS = [
  "C","Db","D","Eb","E","F",
  "Gb","G","Ab","A","Bb","B"
];

export const COLORS = [
  "#ef4444","#f59e0b","#eab308",
  "#22c55e","#06b6d4","#3b82f6","#8b5cf6"
];

export const MODES = [
  ["major","Major (Ionian)",[0,2,4,5,7,9,11]],
  ["dorian","Dorian",[0,2,3,5,7,9,10]],
  ["phrygian","Phrygian",[0,1,3,5,7,8,10]],
  ["lydian","Lydian",[0,2,4,6,7,9,11]],
  ["mixolydian","Mixolydian",[0,2,4,5,7,9,10]],
  ["minor","Natural Minor",[0,2,3,5,7,8,10]],
  ["locrian","Locrian",[0,1,3,5,6,8,10]],
  ["harmonic-minor","Harmonic Minor",[0,2,3,5,7,8,11]],
  ["melodic-minor","Melodic Minor",[0,2,3,5,7,9,11]],
  ["major-pentatonic","Major Pentatonic",[0,2,4,7,9]],
  ["minor-pentatonic","Minor Pentatonic",[0,3,5,7,10]],
  ["blues","Blues",[0,3,5,6,7,10]]
];

export function pc(note) {
  if (typeof note === "number") {
    return ((note % 12) + 12) % 12;
  }
  const normalized = note.replace("♯","#").replace("♭","b");
  let n = SHARPS.indexOf(normalized);
  if (n < 0) n = FLATS.indexOf(normalized);
  return n < 0 ? 0 : n;
}

export function noteName(pitch, preference = "flats") {
  const names = preference === "sharps" ? SHARPS : FLATS;
  return names[((pitch % 12) + 12) % 12]
    .replace("#","♯").replace("b","♭");
}

export function scaleNotes(root, modeId, preference = "flats") {
  const mode = MODES.find(m => m[0] === modeId) || MODES[0];
  return mode[2].map((interval, index) => {
    const pitch = (pc(root) + interval) % 12;
    return {
      pitchClass: pitch,
      degree: index + 1,
      note: noteName(pitch, preference)
    };
  });
}

export function makeOverlay(root, modeId, preference, degrees) {
  return scaleNotes(root, modeId, preference)
    .filter(n => !degrees || degrees.includes(n.degree));
}

export function diatonicOverlay(root, modeId, degree, preference) {
  const parent = scaleNotes(root, modeId, preference);
  const start = Math.min(degree - 1, parent.length - 1);
  const rotated = [
    ...parent.slice(start),
    ...parent.slice(0,start)
  ];

  return rotated.map((note, index) => ({
    ...note,
    degree: index + 1
  }));
}

export function AccidentalSelector({ value, onChange }) {
  return (
    <label className="music-tool-field">
      Note spelling
      <select value={value} onChange={e => onChange(e.target.value)}>
        <option value="flats">Flats (♭)</option>
        <option value="sharps">Sharps (♯)</option>
      </select>
    </label>
  );
}

let nextOverlayId = 1;

export function OverlayControls({
  root, modeId, preference, overlays, onChange
}) {
  const add = () => { if (overlays.length >= 2) return; onChange([
    ...overlays,
    {
      id: nextOverlayId++,
      type: "diatonic",
      degree: 2,
      root: 7,
      modeId: "major",
      enabled: true,
      arpeggio: false,
      degrees: [1,3,5]
    }
  ]); };

  const update = (id, changes) => onChange(
    overlays.map(o => o.id === id ? {...o,...changes} : o)
  );

  return (
    <div className="overlay-controls">
      <div className="overlay-heading">
        <strong>Fingerboard overlays</strong>
        <button type="button" onClick={add} disabled={overlays.length >= 2}>+ Add overlay</button>
      </div>

      {overlays.map(o => {
        const notes = o.type === "diatonic"
          ? diatonicOverlay(root,modeId,o.degree,preference)
          : scaleNotes(o.root,o.modeId,preference);

        return (
          <details className="overlay-section" key={o.id} open>
            <summary className="overlay-section-title">
              <span className="overlay-shape-icon">
                {overlays.findIndex(item => item.id === o.id) === 0
                  ? "■"
                  : "▲"}
              </span>
              <strong>
                {overlays.findIndex(item => item.id === o.id) === 0
                  ? "Secondary overlay"
                  : "Tertiary overlay"}
              </strong>
              <span className="overlay-summary-note">
                {o.type === "diatonic"
                  ? `Degree ${o.degree}`
                  : `${noteName(pc(o.root), preference)} ${MODES.find(m => m[0] === o.modeId)?.[1] ?? o.modeId}`}
              </span>
            </summary>
            <div className="overlay-editor">
            <div className="overlay-heading">
              <label>
                <input type="checkbox" checked={o.enabled}
                  onChange={e => update(o.id,{enabled:e.target.checked})}/>
                Show overlay
              </label>
              <button type="button" onClick={() =>
                onChange(overlays.filter(x => x.id !== o.id))
              }>Remove</button>
            </div>

            <label className="music-tool-field">
              Overlay type
              <select value={o.type}
                onChange={e => update(o.id,{type:e.target.value})}>
                <option value="diatonic">Diatonic</option>
                <option value="independent">Independent</option>
              </select>
            </label>

            {o.type === "diatonic" ? (
              <label className="music-tool-field">
                Degree relative to primary scale
                <select value={o.degree}
                  onChange={e => update(o.id,{degree:Number(e.target.value)})}>
                  {scaleNotes(root,modeId,preference).map(n =>
                    <option key={n.degree} value={n.degree}>
                      {n.degree} — {n.note}
                    </option>
                  )}
                </select>
              </label>
            ) : (
              <div className="overlay-selectors">
                <label className="music-tool-field">
                  Root
                  <select value={pc(o.root)}
                    onChange={e => update(o.id,{root:Number(e.target.value)})}>
                    {(preference === "sharps" ? SHARPS : FLATS).map(n =>
                      <option key={n} value={pc(n)}>{noteName(pc(n), preference)}</option>
                    )}
                  </select>
                </label>

                <label className="music-tool-field">
                  Scale / mode
                  <select value={o.modeId}
                    onChange={e => update(o.id,{modeId:e.target.value})}>
                    {MODES.map(m =>
                      <option key={m[0]} value={m[0]}>{m[1]}</option>
                    )}
                  </select>
                </label>
              </div>
            )}

            <label>
              <input type="checkbox" checked={o.arpeggio}
                onChange={e => update(o.id,{arpeggio:e.target.checked})}/>
              Arpeggio / selected degrees
            </label>

            {o.arpeggio && (
              <div className="overlay-degree-row">
                {notes.map(n =>
                  <button type="button" key={n.degree}
                    aria-pressed={o.degrees.includes(n.degree)}
                    style={{
                      opacity:o.degrees.includes(n.degree)?1:0.35,
                      borderColor:COLORS[(n.degree-1)%7]
                    }}
                    onClick={() => {
                      const selected = o.degrees.includes(n.degree);
                      if (selected && o.degrees.length === 1) return;
                      update(o.id,{
                        degrees:selected
                          ? o.degrees.filter(d => d !== n.degree)
                          : [...o.degrees,n.degree].sort((a,b)=>a-b)
                      });
                    }}>
                    {n.degree} {n.note}
                  </button>
                )}
              </div>
            )}
            </div>
          </details>
        );
      })}
    </div>
  );
}

export function getOverlayNotes(overlay, root, modeId, preference) {
  if (!overlay.enabled) return [];
  const notes = overlay.type === "diatonic"
    ? diatonicOverlay(root,modeId,overlay.degree,preference)
    : scaleNotes(overlay.root,overlay.modeId,preference);

  return overlay.arpeggio
    ? notes.filter(n => overlay.degrees.includes(n.degree))
    : notes;
}

const FIFTHS = [0,7,2,9,4,11,6,1,8,3,10,5];

export function CircleOfFifths({ preference = "flats" }) {
  const [selected,setSelected] = useState(0);
  const center = 180;
  const outerRadius = 137;
  const innerRadius = 90;

  return (
    <section className="circle-fifths-section">
      <h2>Circle of Fifths</h2>
      <p>Clockwise: fifths · Counterclockwise: fourths</p>

      <svg viewBox="0 0 360 360" width="100%"
        role="img" aria-label="Interactive circle of fifths">
        <circle cx={center} cy={center} r="160"
          fill="none" stroke="currentColor" opacity=".25"/>
        <circle cx={center} cy={center} r="111"
          fill="none" stroke="currentColor" opacity=".2"/>

        {FIFTHS.map((pitch,i) => {
          const angle = i*Math.PI/6-Math.PI/2;
          const x = center+outerRadius*Math.cos(angle);
          const y = center+outerRadius*Math.sin(angle);
          const minorPitch = (pitch+9)%12;
          const mx = center+innerRadius*Math.cos(angle);
          const my = center+innerRadius*Math.sin(angle);
          const active = selected === pitch;

          return (
            <g key={pitch}>
              <circle cx={x} cy={y} r="21"
                fill={active?"#3b82f6":"#64748b"}
                fillOpacity={active?1:0.25}/>
              <text x={x} y={y+5} textAnchor="middle"
                fontSize="14" fontWeight="700"
                fill={active?"white":"currentColor"}>
                {noteName(pitch,preference)}
              </text>
              <circle cx={mx} cy={my} r="18"
                fill="currentColor" fillOpacity=".07"/>
              <text x={mx} y={my+4} textAnchor="middle"
                fontSize="12" fill="currentColor">
                {noteName(minorPitch,preference)}m
              </text>
            </g>
          );
        })}

        <text x="180" y="172" textAnchor="middle"
          fontSize="12" fill="currentColor">Selected key</text>
        <text x="180" y="199" textAnchor="middle"
          fontSize="24" fontWeight="700" fill="currentColor">
          {noteName(selected,preference)}
        </text>
      </svg>

      <label className="music-tool-field">
        Highlight key
        <select value={selected}
          onChange={e => setSelected(Number(e.target.value))}>
          {FIFTHS.map(n =>
            <option key={n} value={n}>{noteName(n,preference)}</option>
          )}
        </select>
      </label>
    </section>
  );
}