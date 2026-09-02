export default function HarmonicsPanel({
  harmonics,
  onChange,
}) {
  return (
    <>
      <h2>Harmonics</h2>

      {harmonics.map(
        (value, index) => (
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
                onChange(
                  index,
                  Number(
                    e.target.value
                  )
                )
              }
              style={{
                width: "100%",
              }}
            />
          </div>
        )
      )}
    </>
  );
}