import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { SeverityBadge, SimBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { Select } from "../components/ui/Field";
import { Meter } from "../components/ui/Meter";
import { utcTime } from "../lib/format";
import type { DeviationItem, Drone } from "../types";

export function DeviationsPage({
  fleet,
  requestApi,
  onFocusMap,
}: {
  fleet: Drone[];
  requestApi: (path: string) => Promise<any>;
  onFocusMap: (droneId: number) => void;
}) {
  const [items, setItems] = useState<DeviationItem[]>([]);
  const [droneId, setDroneId] = useState("");
  const [severity, setSeverity] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (droneId) params.set("drone_id", droneId);
    if (severity) params.set("severity", severity);
    requestApi("deviations?" + params.toString())
      .then((d) => setItems(d.items))
      .catch(() => {});
  }, [droneId, severity]);

  return (
    <Card
      eyebrow="FLIGHT PATH DEVIATION DETECTION"
      title={`Route Deviation & GPS Jump History (${items.length})`}
      actions={
        <div className="ss-row-wrap">
          <div style={{ minWidth: 160 }}>
            <Select
              value={droneId}
              onChange={(e) => setDroneId(e.target.value)}
              aria-label="Filter deviations by drone"
            >
              <option value="">All drones</option>
              {fleet.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>
          <div style={{ minWidth: 160 }}>
            <Select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              aria-label="Filter deviations by severity"
            >
              <option value="">All severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
            </Select>
          </div>
        </div>
      }
    >
      <DataTable
        rows={items}
        rowKey={(r) => r.id}
        empty={
          <EmptyState
            variant="radar"
            description="No route deviations exceeding threshold recorded yet. Run a GPS deviation or Abnormal location simulation to inspect path warnings."
          />
        }
        columns={[
          {
            key: "time",
            header: "Time (UTC)",
            render: (r) => (
              <span className="ss-mono" style={{ fontSize: 12.5 }}>
                {utcTime(r.time)}
              </span>
            ),
          },
          {
            key: "drone",
            header: "Drone",
            render: (r) => (
              <span className="ss-row-wrap" style={{ gap: 6 }}>
                <strong>{r.drone_name}</strong>
                {r.simulated && <SimBadge label="SIM" />}
              </span>
            ),
          },
          {
            key: "expected",
            header: "Expected",
            render: (r) => (
              <span className="ss-mono" style={{ fontSize: 12.5 }}>
                {r.expected_lat.toFixed(4)}, {r.expected_lon.toFixed(4)}
              </span>
            ),
          },
          {
            key: "detected",
            header: "Detected",
            render: (r) => (
              <span className="ss-mono" style={{ fontSize: 12.5 }}>
                {r.detected_lat.toFixed(4)}, {r.detected_lon.toFixed(4)}
              </span>
            ),
          },
          {
            key: "offset",
            header: "Offset / Jump",
            render: (r) => (
              <div style={{ minWidth: 150 }}>
                <div className="ss-row-wrap" style={{ gap: 6 }}>
                  <strong className="ss-mono">{r.distance_m} m</strong>
                  <SeverityBadge severity={r.severity} />
                </div>
                <Meter
                  value={Math.min(r.distance_m, r.threshold_m * 2)}
                  max={Math.max(r.threshold_m * 2, 1)}
                  tone={r.distance_m > r.threshold_m ? "danger" : "warn"}
                />
                <span style={{ color: "var(--muted)", fontSize: 12 }}>
                  Thresh {r.threshold_m}m · Jump {r.jump_m}m
                </span>
              </div>
            ),
          },
          { key: "reason", header: "Reason", render: (r) => r.reason },
          {
            key: "map",
            header: "Map",
            render: (r) => (
              <Button
                size="sm"
                icon={<MapPin size={13} />}
                onClick={() => onFocusMap(r.drone_id)}
              >
                Highlight
              </Button>
            ),
          },
        ]}
      />
    </Card>
  );
}
