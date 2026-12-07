import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import { gpsSecurityMeta, networkSecurityMeta } from "../../lib/semantics";
import type { DashboardData } from "../../types";
import { Badge } from "../ui/Badge";
import "./layout-shell.css";

export function ThreatBanner({ dashboard }: { dashboard: DashboardData | null }) {
  if (!dashboard) return null;
  const { gps_security_status, network_security_status, active_alerts, spoofed_drones } =
    dashboard.stats;

  const isDanger =
    gps_security_status === "Under Attack" ||
    network_security_status === "Compromised" ||
    spoofed_drones > 0;
  const isWarn =
    !isDanger &&
    (gps_security_status === "Alert" ||
      network_security_status === "Warning" ||
      active_alerts > 0);

  const tone = isDanger ? "danger" : isWarn ? "warn" : "ok";
  const headline = isDanger
    ? "Under attack"
    : isWarn
      ? "Elevated activity"
      : "All systems secure";
  const detail = isDanger
    ? `${spoofed_drones} aircraft experiencing GPS anomaly or link compromise. Autonomous fail-safe and operator review active.`
    : isWarn
      ? `${active_alerts} active alert(s) awaiting operator acknowledgement across telemetry and link layers.`
      : "All flight corridors nominal and AES-256-GCM telemetry authentication checks passing.";

  const gpsMeta = gpsSecurityMeta(gps_security_status);
  const netMeta = networkSecurityMeta(network_security_status);

  return (
    <div className={`ss-threat-banner ss-threat-${tone}`}>
      <div className="ss-row-wrap" style={{ gap: 16, flex: 1, minWidth: 240 }}>
        <div className="ss-threat-emblem" aria-hidden="true">
          {isDanger && <span className="ss-radar-pulse" />}
          {isDanger ? (
            <ShieldAlert size={24} />
          ) : isWarn ? (
            <AlertTriangle size={24} />
          ) : (
            <ShieldCheck size={24} />
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="ss-eyebrow">FLEET THREAT POSTURE</div>
          <div className="ss-threat-headline">{headline}</div>
          <p style={{ fontSize: 13.5, color: "var(--ink-2)", marginTop: 2 }}>
            {detail}
          </p>
        </div>
      </div>

      <div className="ss-row-wrap">
        <Badge tone={gpsMeta.tone} pulse={gpsMeta.pulse}>
          GPS: {gpsMeta.label}
        </Badge>
        <Badge tone={netMeta.tone} pulse={netMeta.pulse}>
          NET: {netMeta.label}
        </Badge>
      </div>
    </div>
  );
}
