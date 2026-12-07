import { clsx } from "clsx";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { easeOut } from "../../lib/motion";
import "./ui.css";

export type TimelineEntry = {
  key: string | number;
  tone?: "ok" | "warn" | "high" | "danger" | "critical" | "neutral";
  time?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  isNew?: boolean;
};

export function Timeline({ items }: { items: TimelineEntry[] }) {
  return (
    <ol className="ss-timeline">
      {items.map((item) => (
        <motion.li
          key={item.key}
          initial={item.isNew ? { opacity: 0, y: -8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: easeOut }}
          className={clsx("ss-timeline-item", item.isNew && "ss-row-new")}
        >
          <span
            className={clsx(
              "ss-timeline-rail",
              item.tone && `ss-timeline-rail-${item.tone}`,
            )}
            aria-hidden="true"
          />
          <div style={{ minWidth: 0 }}>
            <div className="ss-row-wrap" style={{ gap: 8 }}>
              {item.time && (
                <time
                  className="ss-mono"
                  style={{ fontSize: 12, color: "var(--muted)" }}
                >
                  {item.time}
                </time>
              )}
              <strong style={{ fontSize: 13.5, color: "var(--ink)" }}>
                {item.title}
              </strong>
              {item.meta}
            </div>
            {item.subtitle && (
              <p
                style={{
                  fontSize: 13,
                  color: "var(--ink-2)",
                  marginTop: 2,
                }}
              >
                {item.subtitle}
              </p>
            )}
          </div>
          {item.action && <div>{item.action}</div>}
        </motion.li>
      ))}
    </ol>
  );
}
