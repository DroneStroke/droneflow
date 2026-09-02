export default function AttentionTrainingPanel(
  props
) {
  return (
    <>
      <h2>
        Attention Training
      </h2>

      <label>
        <input
          type="checkbox"
          checked={props.enabled}
          onChange={(e) =>
            props.setEnabled(
              e.target.checked
            )
          }
        />
        Enable
      </label>

      <div>
        Dropouts Per Minute

        <input
          type="range"
          min="1"
          max="30"
          value={props.rate}
          onChange={(e) =>
            props.setRate(
              Number(
                e.target.value
              )
            )
          }
        />
      </div>

      <div>
        Maximum Silence

        <input
          type="range"
          min="1"
          max="60"
          value={
            props.maxSilence
          }
          onChange={(e) =>
            props.setMaxSilence(
              Number(
                e.target.value
              )
            )
          }
        />
      </div>

      <div>
        Fade Speed

        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={
            props.fadeSpeed
          }
          onChange={(e) =>
            props.setFadeSpeed(
              Number(
                e.target.value
              )
            )
          }
        />
      </div>
    </>
  );
}