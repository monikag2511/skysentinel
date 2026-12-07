import { FlightMap } from "../components/map/FlightMap";
import { StatusBadge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { Select, Switch } from "../components/ui/Field";
import { Meter } from "../components/ui/Meter";
import type { Drone } from "../types";
import "../features/watch/watch.css";

export function LiveTrackingPage({
  fleet,
  selected,
  onSelect,
}: {
  fleet: Drone[];
  selected: Drone;
  onSelect: (id: number) => void;
}) {
  const [showAll, setShowAll] = useState(true);
  const latest = selected.track.at(-1);
  const waypoints = [...selected.track].reverse().slice(0, 12);

  return (
    <div className="ss-stack">
      <Card
        eyebrow="LIVE GPS TRACKING & CORRIDOR COMPARISON"
        title="Multi-Drone Tactical Map"
        actions={
          <div className="ss-row-wrap">
            <Switch
              label="Show all drones simultaneously"
              checked={showAll}
              onChange={setShowAll}
            />
            <div style={{ minWidth: 210 }}>
              <Select
                aria-label="Focus aircraft"
                value={selected.id}
                onChange={(e) => onSelect(Number(e.target.value))}
              >
                {fleet.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code ?? `DRN-00${d.id + 1}`} · {d.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        }
      >
        <div style={{ position: "relative" }}>
          <FlightMap
            fleet={fleet}
            selected={selected}
            showAllDrones={showAll}
            onSelectDrone={onSelect}
            minHeight={440}
          />
          {latest && (
            <div
              className="ss-mono"
              style={{
                position: "absolute",
                bottom: 40,
                left: 12,
                zIndex: 400,
                padding: "5px 10px",
                borderRadius: "var(--r-sm)",
                background: "rgba(255, 255, 255, 0.9)",
                backdropFilter: "blur(8px)",
                border: "1px solid var(--border)",
                fontSize: 11.5,
                color: "var(--ink)",
                pointerEvents: "none",
              }}
            >
              {selected.name}: {latest.reading.latitude.toFixed(5)},{" "}
              {latest.reading.longitude.toFixed(5)} ·{" "}
              {latest.reading.speed.toFixed(1)} km/h
            </div>
          )}
        </div>

        <div className="ss-legend">
          <span className="ss-legend-item">
            <span className="ss-swatch-dash" aria-hidden="true" />
            Planned flight route
          </span>
          <span className="ss-legend-item">
            <span className="ss-swatch-line" aria-hidden="true" />
            Actual reported GPS path
          </span>
          <span className="ss-legend-item">
            <span className="ss-swatch-dot" aria-hidden="true" />
            Suspicious / deviated position
          </span>
          <span className="ss-legend-item">
            <span className="ss-swatch-plane" aria-hidden="true" />
            Trusted inertial fix
          </span>
        </div>
      </Card>

      <div className="ss-grid-2">
        <Card
          eyebrow={`SELECTED MARKER TELEMETRY · ${selected.code ?? `DRN-00${selected.id + 1}`}`}
          title={`${selected.name} Live Fix`}
        >
          {latest ? (
            <dl className="ss-kv-grid">
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Reported Lat / Lon</dt>
                <dd className="ss-kv-val">
                  {latest.reading.latitude.toFixed(5)},{" "}
                  {latest.reading.longitude.toFixed(5)}
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Expected Lat / Lon</dt>
                <dd className="ss-kv-val">
                  {latest.expected[0].toFixed(5)},{" "}
                  {latest.expected[1].toFixed(5)}
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Corridor Deviation</dt>
                <dd className="ss-kv-val">
                  {(latest.deviation_m ?? 0).toFixed(1)} m
                  <div style={{ marginTop: 4 }}>
                    <Meter
                      value={Math.min(latest.deviation_m ?? 0, 200)}
                      max={200}
                      tone={(latest.deviation_m ?? 0) > 150 ? "danger" : "ok"}
                      label="Corridor deviation"
                    />
                  </div>
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Classification</dt>
                <dd style={{ marginTop: 2 }}>
                  <StatusBadge
                    status={
                      latest.classification === "GPS Spoofed"
                        ? "GPS Spoofed"
                        : "Normal"
                    }
                    kind="security"
                  />
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Speed / Signal</dt>
                <dd className="ss-kv-val">
                  {latest.reading.speed.toFixed(1)} km/h ·{" "}
                  {latest.reading.signal.toFixed(1)}%
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">GPS / Mode</dt>
                <dd className="ss-kv-val">
                  {selected.gps_status ?? "Connected"} · {selected.mode}
                </dd>
              </div>
            </dl>
          ) : (
            <EmptyState
              variant="radar"
              description="No telemetry history recorded yet."
            />
          )}
        </Card>

        <Card
          eyebrow="MOVEMENT & LOCATION HISTORY"
          title={`Recent Waypoints (${selected.track.length})`}
        >
          <DataTable
            maxHeight="290px"
            rows={waypoints}
            rowKey={(s) => s.seq}
            empty={
              <EmptyState
                variant="radar"
                description="No telemetry history recorded yet."
              />
            }
            columns={[
              {
                key: "seq",
                header: "Seq",
                render: (s) => <code className="ss-mono">#{s.seq}</code>,
              },
              {
                key: "coords",
                header: "Reported GPS",
                render: (s) => (
                  <span className="ss-mono" style={{ fontSize: 12.5 }}>
                    {s.reading.latitude.toFixed(4)},{" "}
                    {s.reading.longitude.toFixed(4)}
                  </span>
                ),
              },
              {
                key: "dev",
                header: "Deviation",
                render: (s) => (
                  <div style={{ minWidth: 96 }}>
                    <span className="ss-mono" style={{ fontSize: 12.5 }}>
                      {(s.deviation_m ?? 0).toFixed(1)} m
                    </span>
                    <Meter
                      value={Math.min(s.deviation_m ?? 0, 200)}
                      max={200}
                      tone={(s.deviation_m ?? 0) > 150 ? "danger" : "ok"}
                    />
                  </div>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (s) => (
                  <StatusBadge
                    status={
                      s.classification === "GPS Spoofed"
                        ? "GPS Spoofed"
                        : "Normal"
                    }
                    kind="security"
                  />
                ),
              },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}

import { useState } from "react";
