import { motion } from "motion/react";
import { easeOut } from "../../lib/motion";
import { SkeletonPage } from "../ui/Skeleton";
import "./layout-shell.css";

export function Splash() {
  return (
    <div className="ss-stack">
      <div className="ss-splash">
        <div className="ss-stack-sm" style={{ justifyItems: "center" }}>
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M32 6L54 15V31C54 44.5 44.6 55.8 32 59C19.4 55.8 10 44.5 10 31V15L32 6Z"
              stroke="var(--brand-600)"
              strokeWidth="2.5"
              fill="var(--brand-50)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: easeOut }}
            />
            <motion.path
              d="M21 27C27 21.5 37 21.5 43 27"
              stroke="var(--ok)"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.25, ease: easeOut }}
            />
            <motion.path
              d="M32 28L39.5 41L32 38L24.5 41L32 28Z"
              fill="var(--brand-600)"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: 0.35 }}
            />
          </svg>
          <div className="ss-wordmark">SkySentinel</div>
          <div className="ss-eyebrow">INITIALIZING FLIGHT CONTROL</div>
          <p role="status" className="ss-sr-only">
            Connecting to flight control…
          </p>
        </div>
      </div>
      <SkeletonPage kpis={4} />
    </div>
  );
}
