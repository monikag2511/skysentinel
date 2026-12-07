import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { relativeSeconds } from "../../lib/format";
import { useTick } from "../../lib/hooks";
import "./layout-shell.css";

export function PageHeader({
  eyebrow,
  title,
  accentDot = false,
  description,
  actions,
  lastUpdatedAt,
}: {
  eyebrow: string;
  title: string;
  accentDot?: boolean;
  description?: string;
  actions?: ReactNode;
  lastUpdatedAt?: number;
}) {
  const nowMs = useTick(1000);
  const titleText = accentDot && title.endsWith(".") ? title.slice(0, -1) : title;

  return (
    <div className="ss-page-header">
      <div>
        <div className="ss-eyebrow">{eyebrow}</div>
        <h1 className="ss-page-h1">
          {titleText}
          {accentDot && <span className="ss-page-h1-dot">.</span>}
        </h1>
        {description && <p className="ss-page-desc">{description}</p>}
      </div>

      {(actions || Boolean(lastUpdatedAt)) && (
        <div className="ss-page-meta">
          {actions}
          {Boolean(lastUpdatedAt) && (
            <span
              className="ss-mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: 11.5,
                color: "var(--muted)",
              }}
            >
              <RefreshCw size={11} aria-hidden="true" />
              Updated {relativeSeconds(lastUpdatedAt!, nowMs)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
