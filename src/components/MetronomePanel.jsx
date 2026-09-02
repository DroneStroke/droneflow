export default function MetronomePanel(
  props
) {
  return (
    <>
      <h2>Metronome</h2>

      <label>
        <input
          type="checkbox"
          checked={
            props.enabled
          }
          onChange={(e) =>
            props.setEnabled(
              e.target.checked
            )
          }
        />
        Enabled
      </label>

      <br />
      <br />

      <label>
        BPM
      </label>

      <br />

      <input
        type="number"
        min="20"
        max="300"
        value={props.bpm}
        onChange={(e) =>
          props.setBpm(
            Number(
              e.target.value
            )
          )
        }
      />

      <br />
      <br />

      <label>
        Time Signature
      </label>

      <br />

      <select
        value={
          props.beatsPerMeasure
        }
        onChange={(e) =>
          props.setBeats(
            Number(
              e.target.value
            )
          )
        }
      >
        <option value={1}>
          1/1
        </option>

        <option value={2}>
          2/4
        </option>

        <option value={3}>
          3/4
        </option>

        <option value={4}>
          4/4
        </option>

        <option value={5}>
          5/4
        </option>

        <option value={6}>
          6/8
        </option>
      </select>

      <div
        style={{
          marginTop: 8,
          fontSize: 12,
          opacity: 0.8,
        }}
      >
        {props.beatsPerMeasure === 1
          ? "Simple click with no accent"
          : `${props.beatsPerMeasure}-beat measure with accented downbeat`}
      </div>

      <br />

      <label>
        Volume: {props.volume}
      </label>

      <br />

      <input
        type="range"
        min="0"
        max="100"
        value={props.volume}
        onChange={(e) =>
          props.setVolume(
            Number(
              e.target.value
            )
          )
        }
        style={{
          width: "100%",
        }}
      />
    </>
  );
}
``