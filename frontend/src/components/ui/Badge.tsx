import { clsx } from "clsx";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Info,
  ShieldAlert,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  alertStatusMeta,
  droneModeMeta,
  droneSecurityMeta,
  severityMeta,
} from "../../lib/semantics";
import type { SemanticTone } from "../../lib/semantics";
import "./ui.css";

function toneIcon(tone: SemanticTone) {
  switch (tone) {
    case "critical":
      return <ShieldAlert size={12} aria-hidden="true" />;
    case "danger":
    case "high":
      return <AlertTriangle size={12} aria-hidden="true" />;
    case "warn":
      return <AlertCircle size={12} aria-hidden="true" />;
    case "ok":
      return <CheckCircle2 size={12} aria-hidden="true" />;
    default:
      return <Info size={12} aria-hidden="true" />;
  }
}

export function Badge({
  tone = "neutral",
  pulse = false,
  icon,
  className,
  children,
}: {
  tone?: SemanticTone;
  pulse?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={clsx("ss-badge", `ss-badge-${tone}`, className)}>
      {pulse && (
        <span
          className="ss-badge-dot ss-badge-dot-pulse"
          aria-hidden="true"
        />
      )}
      {icon ?? toneIcon(tone)}
      <span>{children}</span>
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: string }) {
  const meta = severityMeta(severity);
  return (
    <Badge tone={meta.tone} pulse={meta.pulse} className={`severity ${severity}`}>
      {meta.label}
    </Badge>
  );
}

export function StatusBadge({
  status,
  kind = "alert",
}: {
  status: string;
  kind?: "alert" | "security" | "mode";
}) {
  const meta =
    kind === "security"
      ? droneSecurityMeta(status)
      : kind === "mode"
        ? droneModeMeta(status)
        : alertStatusMeta(status);
  return (
    <Badge tone={meta.tone} pulse={meta.pulse}>
      {meta.label}
    </Badge>
  );
}

export function SimBadge({ label = "SIM" }: { label?: string }) {
  return (
    <span className="ss-badge ss-badge-sim">
      <FlaskConical size={11} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
