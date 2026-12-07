import { useId } from "react";
import "./ui.css";

export function Meter({
  value,
  max = 100,
  tone,
  label,
}: {
  value: number;
  max?: number;
  tone?: "ok" | "warn" | "danger" | "brand";
  label?: string;
}) {
  const ratio = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const resolvedTone =
    tone ?? (ratio < 0.25 ? "danger" : ratio < 0.5 ? "warn" : "ok");
  const fill =
    resolvedTone === "danger"
      ? "var(--danger)"
      : resolvedTone === "warn"
        ? "var(--warn)"
        : resolvedTone === "brand"
          ? "var(--brand-600)"
          : "var(--ok)";

  return (
    <div
      className="ss-meter-track"
      role="progressbar"
      aria-label={label ?? "Level indicator"}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className="ss-meter-fill"
        style={{
          transform: `scaleX(${ratio})`,
          backgroundColor: fill,
        }}
      />
    </div>
  );
}

export function RingGauge({
  value,
  max = 100,
  size = 54,
  stroke = 5,
  dangerBelow,
  label,
  displayText,
}: {
  value: number;
  max?: number;
  size?: number;
  stroke?: number;
  dangerBelow?: number;
  label?: string;
  displayText?: string;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const offset = circ * (1 - ratio);
  const isDanger = dangerBelow !== undefined && value < dangerBelow;
  const color = isDanger ? "var(--danger)" : ratio < 0.5 ? "var(--warn)" : "var(--ok)";

  return (
    <div
      className="ss-ring-wrap"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ? `${label}: ${displayText ?? `${Math.round(value)}%`}` : undefined}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--surface-sunken)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 600ms var(--ease-out)" }}
        />
      </svg>
      <span className="ss-ring-label" style={isDanger ? { color: "var(--danger-ink)" } : undefined}>
        {displayText ?? `${Math.round(value)}%`}
      </span>
    </div>
  );
}

export function Sparkline({
  values,
  color = "var(--brand-600)",
  width = 88,
  height = 24,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const gradId = useId();
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, idx) => {
    const x = (idx / (values.length - 1)) * width;
    const y = height - 3 - ((v - min) / span) * (height - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.24" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        fill={`url(#${gradId})`}
        points={`0,${height} ${pts.join(" ")} ${width},${height}`}
      />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts.join(" ")}
      />
    </svg>
  );
}
