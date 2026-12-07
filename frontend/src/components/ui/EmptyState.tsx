import type { ReactNode } from "react";
import "./ui.css";

export function EmptyState({
  variant = "radar",
  title,
  description,
  action,
}: {
  variant?: "radar" | "shield";
  title?: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="ss-empty">
      {variant === "shield" ? (
        <svg
          width="52"
          height="52"
          viewBox="0 0 52 52"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="26" cy="26" r="24" fill="var(--brand-50)" />
          <path
            d="M26 11L38 16V25.5C38 33 32.8 39.2 26 41C19.2 39.2 14 33 14 25.5V16L26 11Z"
            fill="var(--surface)"
            stroke="var(--brand-500)"
            strokeWidth="2"
          />
          <path
            d="M21 26.5L24.5 30L31.5 22.5"
            stroke="var(--ok)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg
          width="52"
          height="52"
          viewBox="0 0 52 52"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="26" cy="26" r="24" fill="var(--bg-tint)" />
          <circle
            cx="26"
            cy="26"
            r="16"
            stroke="var(--brand-200)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx="26"
            cy="26"
            r="9"
            stroke="var(--ok)"
            strokeWidth="1.5"
          />
          <circle cx="26" cy="26" r="3" fill="var(--brand-600)" />
        </svg>
      )}
      {title && <div className="ss-empty-title">{title}</div>}
      <p className="ss-empty-desc">{description}</p>
      {action}
    </div>
  );
}
