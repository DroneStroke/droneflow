export default function StatusIndicator({
  running,
  dropoutActive,
}) {
  let color = "#999";
  let label = "STOPPED";

  if (running) {
    color = dropoutActive
      ? "#cc0000"
      : "#0b7d26";

    label = dropoutActive
      ? "DROPOUT ACTIVE"
      : "DRONE ACTIVE";
  }

  return (
    <div
      style={{
        background: color,
        color: "white",
        padding: 12,
        borderRadius: 8,
        fontWeight: "bold",
      }}
    >
      {label}
    </div>
  );
}