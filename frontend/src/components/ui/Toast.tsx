import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import type { ToastItem } from "../../context/ToastContext";
import { springSoft } from "../../lib/motion";
import "./ui.css";

function ToastCard({ item }: { item: ToastItem }) {
  const { dismissToast } = useToast();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => dismissToast(item.id), item.durationMs);
    return () => clearTimeout(t);
  }, [paused, item.id, item.durationMs, dismissToast]);

  const icon =
    item.tone === "success" ? (
      <CheckCircle2 size={17} style={{ color: "var(--ok)" }} />
    ) : item.tone === "error" ? (
      <AlertTriangle size={17} style={{ color: "var(--danger)" }} />
    ) : item.tone === "warn" ? (
      <AlertCircle size={17} style={{ color: "var(--warn-ink)" }} />
    ) : (
      <Info size={17} style={{ color: "var(--brand-600)" }} />
    );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 32, scale: 0.96 }}
      transition={springSoft}
      className={`ss-toast ss-toast-${item.tone}`}
      role={item.tone === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span aria-hidden="true" style={{ marginTop: 2 }}>
        {icon}
      </span>
      <div style={{ minWidth: 0 }}>
        {item.title && (
          <div style={{ fontWeight: 700, fontSize: 13 }}>{item.title}</div>
        )}
        <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
          {item.message}
        </div>
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => dismissToast(item.id)}
        className="ss-btn ss-btn-ghost ss-btn-icon"
        style={{ minWidth: 28, minHeight: 28, padding: 4 }}
      >
        <X size={14} aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function ToastRegion() {
  const { toasts } = useToast();
  return (
    <div className="ss-toast-stack" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} />
        ))}
      </AnimatePresence>
    </div>
  );
}
