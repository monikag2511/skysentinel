import {
  Activity,
  AlertTriangle,
  BellRing,
  Cpu,
  Network,
  Plane,
  Radar,
  ShieldAlert,
} from "lucide-react";
import { ThreatBanner } from "../components/layout/ThreatBanner";
import { SeverityBadge, SimBadge, StatusBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { StatCard } from "../components/ui/StatCard";
import { utcTime } from "../lib/format";
import type { DashboardData, NavSection } from "../types";

export function DashboardOverview({
  dashboard,
  onNavigate,
}: {
  dashboard: DashboardData | null;
  onNavigate: (s: NavSection) => void;
}) {
  if (!dashboard) return null;
  const s = dashboard.stats;
  const netTone =
    s.network_security_status === "Compromised"
      ? "danger"
      : s.network_security_status === "Warning"
        ? "warn"
        : "ok";
  const gpsTone =
    s.gps_security_status === "Under Attack"
      ? "danger"
      : s.gps_security_status === "Alert"
        ? "warn"
        : "ok";

  return (
    <section aria-label="Security dashboard summary" className="ss-stack">
      <ThreatBanner dashboard={dashboard} />

      <div className="ss-kpi-grid">
        <StatCard
          label="REGISTERED DRONES"
          value={s.total_registered}
          sub="Manage fleet registry"
          icon={<Plane size={16} />}
          tone="neutral"
          onClick={() => onNavigate("drones")}
        />
        <StatCard
          label="CURRENTLY ACTIVE"
          value={s.active_drones}
          sub={`${s.normal_drones} operating normally`}
          icon={<Activity size={16} />}
          tone="ok"
          onClick={() => onNavigate("health")}
        />
        <StatCard
          label="GPS SPOOFED DRONES"
          value={s.spoofed_drones}
          sub={
            s.spoofed_drones > 0 ? "Hold / recovery active" : "All corridors clean"
          }
          icon={<Cpu size={16} />}
          tone={s.spoofed_drones > 0 ? "danger" : "ok"}
          onClick={() => onNavigate("ml")}
        />
        <StatCard
          label="DETECTED CYBERATTACKS"
          value={s.total_cyberattacks}
          sub="Across GPS & network links"
          icon={<ShieldAlert size={16} />}
          tone={s.total_cyberattacks > 0 ? "warn" : "ok"}
          onClick={() => onNavigate("logs")}
        />
        <StatCard
          label="CRITICAL / HIGH ALERTS"
          value={s.critical_alerts}
          sub={`${s.active_alerts} total active alerts`}
          icon={<BellRing size={16} />}
          tone={s.critical_alerts > 0 ? "danger" : "ok"}
          onClick={() => onNavigate("alerts")}
        />
        <StatCard
          label="NETWORK SECURITY"
          value={s.network_security_status}
          sub="AES-256-GCM link status"
          icon={<Network size={16} />}
          tone={netTone}
          onClick={() => onNavigate("network")}
        />
        <StatCard
          label="GPS SECURITY STATUS"
          value={s.gps_security_status}
          sub="ML + corridor verification"
          icon={<Radar size={16} />}
          tone={gpsTone}
          onClick={() => onNavigate("tracking")}
        />
      </div>

      <div className="ss-grid-2">
        <Card
          eyebrow="THREAT FEED"
          title="Recent attack history"
          actions={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onNavigate("alerts")}
            >
              Alert Centre
            </Button>
          }
        >
          <DataTable
            rows={dashboard.recent_attacks.slice(0, 6)}
            rowKey={(a) => a.id}
            empty={
              <EmptyState
                variant="shield"
                description="No cyberattacks detected yet. Use Attack Simulation or Flight Watch scenarios to test defenses."
              />
            }
            columns={[
              {
                key: "alert",
                header: "Alert",
                render: (a) => (
                  <span className="ss-row-wrap" style={{ gap: 6 }}>
                    <code className="ss-mono">{a.alert_code}</code>
                    {a.simulated && <SimBadge label="SIM" />}
                  </span>
                ),
              },
              { key: "drone", header: "Drone", render: (a) => a.drone_name },
              { key: "type", header: "Attack Type", render: (a) => a.attack_type },
              {
                key: "sev",
                header: "Severity",
                render: (a) => <SeverityBadge severity={a.severity} />,
              },
              {
                key: "status",
                header: "Status",
                render: (a) => <StatusBadge status={a.status} kind="alert" />,
              },
            ]}
          />
        </Card>

        <Card
          eyebrow="TELEMETRY STREAM"
          title="Latest drone activity"
          actions={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onNavigate("logs")}
            >
              All Logs
            </Button>
          }
        >
          <DataTable
            rows={dashboard.latest_activity.slice(0, 6)}
            rowKey={(e) => e.id}
            empty={
              <EmptyState
                variant="radar"
                description="No activity recorded yet."
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<AlertTriangle size={14} />}
                    onClick={() => onNavigate("simulation")}
                  >
                    Open Cyber Range
                  </Button>
                }
              />
            }
            columns={[
              {
                key: "time",
                header: "Time (UTC)",
                render: (e) => (
                  <span className="ss-mono" style={{ fontSize: 12.5 }}>
                    {utcTime(e.time)}
                  </span>
                ),
              },
              { key: "drone", header: "Drone", render: (e) => e.drone_name },
              { key: "event", header: "Event", render: (e) => e.kind },
              { key: "status", header: "Status", render: (e) => e.status },
            ]}
          />
        </Card>
      </div>
    </section>
  );
}
