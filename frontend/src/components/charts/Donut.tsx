import "./charts.css";

export type DonutSegment = {
  label: string;
  value: number;
  color: string;
};

export function Donut({
  segments,
  size = 132,
  stroke = 16,
  centerLabel,
  centerSub,
}: {
  segments: DonutSegment[];
  size?: number;
  stroke?: number;
  centerLabel?: string;
  centerSub?: string;
}) {
  const total = segments.reduce((acc, s) => acc + s.value, 0);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="ss-donut-wrap">
      <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={segments.map((s) => `${s.label}: ${s.value}`).join(", ")}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--surface-sunken)"
            strokeWidth={stroke}
          />
          {total > 0 &&
            segments.map((seg) => {
              const frac = seg.value / total;
              const dash = frac * circ;
              const dashOffset = -offset * circ;
              offset += frac;
              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circ - dash}`}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  style={{ transition: "stroke-dasharray 600ms var(--ease-out)" }}
                />
              );
            })}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeContent: "center",
            textAlign: "center",
          }}
        >
          <strong className="ss-mono" style={{ fontSize: 18, lineHeight: "22px" }}>
            {centerLabel ?? total}
          </strong>
          {centerSub && (
            <span style={{ fontSize: 11, color: "var(--muted)" }}>
              {centerSub}
            </span>
          )}
        </div>
      </div>

      <div className="ss-donut-legend">
        {segments.map((seg) => (
          <div key={seg.label} className="ss-donut-legend-row">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: seg.color,
                  display: "inline-block",
                }}
                aria-hidden="true"
              />
              <span>{seg.label}</span>
            </span>
            <strong className="ss-mono">{seg.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
