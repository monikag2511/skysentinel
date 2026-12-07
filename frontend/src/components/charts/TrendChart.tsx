import { motion } from "motion/react";
import { useId, useState } from "react";
import { easeOut } from "../../lib/motion";
import type { Bucket } from "../../types";
import { EmptyState } from "../ui/EmptyState";
import "./charts.css";

export function TrendChart({ items }: { items: Bucket[] }) {
  const gradId = useId();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <EmptyState
        variant="radar"
        description="No historical trend points yet."
      />
    );
  }

  const w = 600;
  const h = 190;
  const padL = 36;
  const padR = 24;
  const padT = 18;
  const padB = 30;
  const max = Math.max(...items.map((i) => i.count), 1);

  const pts = items.map((item, idx) => {
    const x =
      items.length === 1
        ? w / 2
        : padL + (idx / (items.length - 1)) * (w - padL - padR);
    const y = h - padB - (item.count / max) * (h - padT - padB);
    return { x, y, ...item };
  });

  const linePath = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padB} L ${pts[0].x.toFixed(1)} ${h - padB} Z`;
  const hovered = hoveredIdx !== null ? pts[hoveredIdx] : null;

  return (
    <div className="ss-trend-wrap">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        style={{ width: "100%", height: "200px", display: "block" }}
        role="img"
        aria-label="Historical attack trend chart"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-500)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--brand-500)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((step) => {
          const y = h - padB - step * (h - padT - padB);
          const tickVal = Math.round(step * max);
          return (
            <g key={step}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                stroke="var(--border)"
                strokeWidth="1"
                strokeDasharray={step === 0 ? undefined : "3 4"}
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fontFamily="var(--font-mono)"
                fill="var(--muted)"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        <motion.path
          d={areaPath}
          fill={`url(#${gradId})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.15 }}
        />

        <motion.path
          d={linePath}
          fill="none"
          stroke="var(--brand-600)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: easeOut }}
        />

        {hovered && (
          <line
            x1={hovered.x}
            y1={padT}
            x2={hovered.x}
            y2={h - padB}
            stroke="var(--brand-200)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        )}

        {pts.map((p, idx) => (
          <g
            key={p.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            style={{ cursor: "pointer" }}
          >
            <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === idx ? 5.5 : 4}
              fill="var(--ok)"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={p.x}
              y={h - 8}
              fontSize="10.5"
              fontFamily="var(--font-mono)"
              fill="var(--muted)"
              textAnchor="middle"
            >
              {p.label.slice(5)}
            </text>
          </g>
        ))}
      </svg>

      {hovered && (
        <div
          className="ss-trend-tooltip"
          style={{ left: `${(hovered.x / w) * 100}%` }}
        >
          {hovered.label}: <strong>{hovered.count}</strong>
        </div>
      )}

      <table className="ss-sr-only">
        <caption>Historical attack trend data</caption>
        <thead>
          <tr>
            <th>Period</th>
            <th>Count</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.label}>
              <td>{item.label}</td>
              <td>{item.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
