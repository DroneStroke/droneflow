import { NOTES } from "../data/notes";

export default function DroneControls(
  props
) {
  return (
    <>
      <h2>Primary Drone</h2>

      <select
        value={props.primaryNote}
        onChange={(e) =>
          props.setPrimaryNote(
            e.target.value
          )
        }
      >
        {NOTES.map((note) => (
          <option key={note}>
            {note}
          </option>
        ))}
      </select>

      <select
        value={props.primaryOctave}
        onChange={(e) =>
          props.setPrimaryOctave(
            Number(
              e.target.value
            )
          )
        }
      >
        {[1,2,3,4,5,6,7].map(
          (o) => (
            <option key={o}>
              {o}
            </option>
          )
        )}
      </select>
    </>
  );
}