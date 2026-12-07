import { CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { easeOut } from "../../lib/motion";
import "./ui.css";

export function Stepper({ steps }: { steps: string[] }) {
  return (
    <ol
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "grid",
        gap: 8,
      }}
    >
      {steps.map((step, idx) => (
        <motion.li
          key={`${idx}-${step}`}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.24,
            delay: Math.min(idx * 0.16, 0.96),
            ease: easeOut,
          }}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            padding: "8px 12px",
            borderRadius: "var(--r-sm)",
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
          }}
        >
          <CheckCircle2
            size={16}
            style={{ color: "var(--ok)", flexShrink: 0, marginTop: 2 }}
            aria-hidden="true"
          />
          <span style={{ fontSize: 13.5, color: "var(--ink)" }}>{step}</span>
        </motion.li>
      ))}
    </ol>
  );
}
