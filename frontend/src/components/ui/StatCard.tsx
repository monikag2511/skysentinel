import { clsx } from "clsx";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useCountUp } from "../../lib/hooks";
import { Sparkline } from "./Meter";
import "./ui.css";

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = "neutral",
  spark,
  digits = 0,
  suffix = "",
  onClick,
}: {
  label: string;
  value: number | string;
  sub?: ReactNode;
  icon?: ReactNode;
  tone?: "ok" | "warn" | "danger" | "info" | "neutral";
  spark?: number[];
  digits?: number;
  suffix?: string;
  onClick?: () => void;
}) {
  const isNum = typeof value === "number";
  const animated = useCountUp(isNum ? value : 0);
  const displayVal = isNum
    ? `${animated.toFixed(digits)}${suffix}`
    : `${value}${suffix}`;

  const prevTone = useRef(tone);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (prevTone.current !== "danger" && tone === "danger") {
      setShake(true);
      const t = setTimeout(() => setShake(false), 450);
      prevTone.current = tone;
      return () => clearTimeout(t);
    }
    prevTone.current = tone;
  }, [tone]);

  const content = (
    <>
      <div className="ss-stat-top">
        <span className="ss-eyebrow">{label}</span>
        {icon && <span className="ss-stat-icon" aria-hidden="true">{icon}</span>}
      </div>
      <div className="ss-row-between">
        <strong className="ss-stat-value">{displayVal}</strong>
        {spark && <Sparkline values={spark} />}
      </div>
      {sub && <span className="ss-stat-sub">{sub}</span>}
    </>
  );

  const classes = clsx(
    "ss-stat-card",
    `ss-tone-${tone}`,
    shake && "ss-shake-once",
  );

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <div className={classes}>{content}</div>;
}
