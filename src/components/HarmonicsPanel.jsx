import { useState } from "react";

export default function HarmonicsPanel({
  harmonics,
  onChange,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Harmonics</h2>

        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls="harmonic-controls"
          style={{
            width: "auto",
            padding: "8px 12px",
            whiteSpace: "nowrap",
          }}
        >
          {expanded ? "Hide Controls" : "Adjust Harmonics"}
        </button>
      </div>

      {!expanded && (
        <p
          style={{
            marginTop: 8,
            marginBottom: 0,
            opacity: 0.7,
            fontSize: "0.9em",
          }}
        >
          Harmonic levels are locked from accidental changes.
        </p>
      )}

      {expanded && (
        <div id="harmonic-controls" style={{ marginTop: 12 }}>
          {harmonics.map((value, index) => (
            <div key={index}>
              <label>
                Harmonic {index + 1}
              </label>

              <input
                type="range"
                min="0"
                max="100"
                value={value}
                onChange={(e) =>
                  onChange(index, Number(e.target.value))
                }
                style={{ width: "100%" }}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
