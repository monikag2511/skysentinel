import { motion } from "motion/react";
import { easeOut } from "../../lib/motion";
import { EmptyState } from "../ui/EmptyState";
import "./charts.css";

export type BarListItem = {
  label: string;
  count: number;
  displayValue?: string;
  color?: string;
};

export function BarList({
  items,
  defaultColor = "var(--brand-600)",
  emptyText = "No data for selected filters.",
}: {
  items: BarListItem[];
  defaultColor?: string;
  emptyText?: string;
}) {
  if (items.length === 0) {
    return <EmptyState variant="radar" description={emptyText} />;
  }
  const max = Math.max(...items.map((i) => i.count), 0.0001);

  return (
    <div className="ss-bar-list">
      {items.map((item, idx) => {
        const ratio = Math.max(0.03, Math.min(1, item.count / max));
        return (
          <div key={item.label}>
            <div className="ss-bar-head">
              <span>{item.label}</span>
              <code className="ss-mono" style={{ fontWeight: 600 }}>
                {item.displayValue ?? item.count}
              </code>
            </div>
            <div className="ss-bar-track">
              <motion.div
                className="ss-bar-fill"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: ratio }}
                transition={{
                  duration: 0.6,
                  delay: Math.min(idx * 0.05, 0.35),
                  ease: easeOut,
                }}
                style={{ background: item.color ?? defaultColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
