import { AlertTriangle, Download, FileText, MapPin } from "lucide-react";
import { useState } from "react";
import { Badge, SeverityBadge, StatusBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { RingGauge } from "../components/ui/Meter";
import { SkeletonPage } from "../components/ui/Skeleton";
import { utcTime } from "../lib/format";
import type {
  DashboardData,
  DroneHealth,
  DroneReportResponse,
} from "../types";

export function FleetHealthPage({
  dashboard,
  onSelectDrone,
  requestApi,
}: {
  dashboard: DashboardData | null;
  onSelectDrone: (id: number) => void;
  requestApi: (path: string) => Promise<any>;
}) {
  const [selectedReport, setSelectedReport] =
    useState<DroneReportResponse | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);

  async function openReport(drone: DroneHealth) {
    setLoadingId(drone.id);
    try {
      const data = await requestApi(`drones/${drone.id}/report`);
      setSelectedReport(data);
    } finally {
      setLoadingId(null);
    }
  }

  function downloadDroneReport() {
    if (!selectedReport) return;
    const blob = new Blob([JSON.stringify(selectedReport, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedReport.drone.code.toLowerCase()}-security-report.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (!dashboard) {
    return (
      <SkeletonPage
        kpis={3}
        srText="Loading fleet health telemetry…"
      />
    );
  }

  return (
    <div className="ss-stack">
      <Card
        eyebrow="MULTI-DRONE & HEALTH MONITORING"
        title="Fleet Health & Security Matrix"
        actions={
          <Badge tone="info">
            {dashboard.drone_health.length} Drones Monitored
          </Badge>
        }
      >
        <div className="ss-grid-3">
          {dashboard.drone_health.map((d) => {
            const isDanger = d.security_status === "GPS Spoofed";
            const isWarn =
              d.warnings.length > 0 || d.security_status === "Network Warning";
            const tone = isDanger ? "danger" : isWarn ? "warn" : "ok";

            return (
              <Card
                key={d.id}
                compact
                variant="tinted"
                tone={tone}
                eyebrow={d.code}
                title={d.name}
                description={d.model_type}
                actions={
                  <StatusBadge status={d.security_status} kind="security" />
                }
              >
                <div className="ss-stack-sm">
                  <div
                    className="ss-row-wrap"
                    style={{ justifyContent: "space-around", padding: "6px 0" }}
                  >
                    <div style={{ textAlign: "center" }}>
                      <RingGauge
                        value={d.battery}
                        dangerBelow={25}
                        label={`${d.name} Battery`}
                      />
                      <div className="ss-kv-label" style={{ marginTop: 4 }}>
                        Battery
                      </div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <RingGauge
                        value={d.signal}
                        dangerBelow={45}
                        label={`${d.name} GPS Signal`}
                      />
                      <div className="ss-kv-label" style={{ marginTop: 4 }}>
                        GPS Signal
                      </div>
                    </div>
                  </div>

                  <dl className="ss-kv-grid">
                    <div className="ss-kv-tile">
                      <dt className="ss-kv-label">Altitude</dt>
                      <dd className="ss-kv-val">{d.altitude} m</dd>
                    </div>
                    <div className="ss-kv-tile">
                      <dt className="ss-kv-label">Speed</dt>
                      <dd className="ss-kv-val">{d.speed} km/h</dd>
                    </div>
                    <div className="ss-kv-tile">
                      <dt className="ss-kv-label">GPS Status</dt>
                      <dd className="ss-kv-val">{d.gps_status}</dd>
                    </div>
                    <div className="ss-kv-tile">
                      <dt className="ss-kv-label">Network / Comm</dt>
                      <dd className="ss-kv-val">{d.comm_status}</dd>
                    </div>
                    <div className="ss-kv-tile">
                      <dt className="ss-kv-label">Sensor Status</dt>
                      <dd className="ss-kv-val">{d.sensor_status}</dd>
                    </div>
                    <div className="ss-kv-tile">
                      <dt className="ss-kv-label">Flight Status</dt>
                      <dd className="ss-kv-val">{d.flight_status}</dd>
                    </div>
                  </dl>

                  {d.warnings.length > 0 && (
                    <div
                      className="ss-error-banner"
                      style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}
                    >
                      {d.warnings.map((w, idx) => (
                        <div
                          key={idx}
                          className="ss-row-wrap"
                          style={{ gap: 6, fontSize: 12.5 }}
                        >
                          <AlertTriangle size={14} aria-hidden="true" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="ss-row-wrap">
                    <Button
                      variant="primary"
                      size="sm"
                      loading={loadingId === d.id}
                      icon={<FileText size={14} />}
                      onClick={() => void openReport(d)}
                    >
                      {loadingId === d.id
                        ? "Loading…"
                        : "Security Report & Activity"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<MapPin size={14} />}
                      onClick={() => onSelectDrone(d.id)}
                    >
                      Focus on Map
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </Card>

      {selectedReport && (
        <Card
          eyebrow={`INDIVIDUAL DRONE REPORT · ${selectedReport.drone.code}`}
          title={`${selectedReport.drone.name} Activity & Security Report`}
          actions={
            <div className="ss-row-wrap">
              <Button
                variant="primary"
                size="sm"
                icon={<Download size={14} />}
                onClick={downloadDroneReport}
              >
                Export JSON Report
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </Button>
            </div>
          }
        >
          <div className="ss-grid-2">
            <div className="ss-stack-sm">
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>
                Recent Alerts ({selectedReport.alerts.length})
              </h3>
              <DataTable
                rows={selectedReport.alerts.slice(0, 8)}
                rowKey={(a) => a.id}
                columns={[
                  {
                    key: "code",
                    header: "Code",
                    render: (a) => <code className="ss-mono">{a.alert_code}</code>,
                  },
                  {
                    key: "attack",
                    header: "Attack",
                    render: (a) => a.attack_type,
                  },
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
            </div>

            <div className="ss-stack-sm">
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>
                Activity History ({selectedReport.events.length})
              </h3>
              <DataTable
                rows={selectedReport.events.slice(0, 8)}
                rowKey={(e) => e.id}
                columns={[
                  {
                    key: "time",
                    header: "Time",
                    render: (e) => (
                      <span className="ss-mono" style={{ fontSize: 12 }}>
                        {utcTime(e.time)}
                      </span>
                    ),
                  },
                  { key: "kind", header: "Kind", render: (e) => e.kind },
                  { key: "detail", header: "Detail", render: (e) => e.detail },
                ]}
              />
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
