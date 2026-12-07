import { Check, CheckCheck, Eye, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Badge,
  SeverityBadge,
  SimBadge,
  StatusBadge,
} from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { Drawer } from "../components/ui/Drawer";
import { EmptyState } from "../components/ui/EmptyState";
import { SearchField, Select } from "../components/ui/Field";
import { useToast } from "../context/ToastContext";
import { dateTime } from "../lib/format";
import { useDebounce } from "../lib/hooks";
import type { AlertRow } from "../types";

export function AlertsPage({
  role,
  soundEnabled,
  onToggleSound,
  requestApi,
  onChanged,
}: {
  role: "viewer" | "operator";
  soundEnabled: boolean;
  onToggleSound: () => void;
  requestApi: (path: string, options?: RequestInit) => Promise<any>;
  onChanged: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<AlertRow[]>([]);
  const [attackTypes, setAttackTypes] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 200);
  const [severity, setSeverity] = useState("");
  const [attackType, setAttackType] = useState("");
  const [selected, setSelected] = useState<AlertRow | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const seenIds = useRef<Set<number>>(new Set());
  const newKeys = new Set<number>();

  async function load() {
    const params = new URLSearchParams();
    if (debouncedQ.trim()) params.set("q", debouncedQ.trim());
    if (severity) params.set("severity", severity);
    if (attackType) params.set("attack_type", attackType);
    const res = await requestApi("alerts?" + params.toString());
    if (seenIds.current.size > 0) {
      for (const a of res.items as AlertRow[]) {
        if (!seenIds.current.has(a.id)) {
          if (a.severity === "Critical" && a.status === "Active") {
            pushToast(
              `${a.attack_type} on ${a.drone_name ?? "fleet"}`,
              "error",
              `Critical Alert ${a.alert_code}`,
            );
          }
        }
      }
    }
    setItems(res.items);
    setAttackTypes(res.attack_types);
  }

  if (seenIds.current.size > 0) {
    for (const a of items) {
      if (!seenIds.current.has(a.id)) newKeys.add(a.id);
    }
  }
  useEffect(() => {
    for (const a of items) seenIds.current.add(a.id);
  }, [items]);

  useEffect(() => {
    load().catch(() => {});
    const t = setInterval(() => void load().catch(() => {}), 4500);
    return () => clearInterval(t);
  }, [debouncedQ, severity, attackType]);

  async function act(id: number, action: "acknowledge" | "resolve") {
    setBusyId(id);
    try {
      await requestApi(`alerts/${id}/${action}`, {
        method: "POST",
        headers: { "X-Sky-Command": "1" },
      });
      pushToast(
        action === "acknowledge" ? "Alert acknowledged." : "Alert resolved.",
        "success",
      );
      await load();
      await onChanged();
    } catch (e) {
      pushToast((e as Error).message, "error");
    } finally {
      setBusyId(null);
    }
  }

  const counts = {
    Critical: items.filter((i) => i.severity === "Critical").length,
    High: items.filter((i) => i.severity === "High").length,
    Medium: items.filter((i) => i.severity === "Medium").length,
    Low: items.filter((i) => i.severity === "Low").length,
  };

  return (
    <div className="ss-stack">
      <Card
        eyebrow="REAL-TIME SECURITY ALERT CENTRE"
        title={`Live Alerts & Notification History (${items.length})`}
        actions={
          <div className="ss-row-wrap">
            <span
              className="ss-row-wrap"
              style={{ gap: 6, fontSize: 12, color: "var(--ok-ink)", fontWeight: 600 }}
            >
              <span className="ss-live-dot" aria-hidden="true" />
              Live · refreshing every 4.5 s
            </span>
            <Button
              size="sm"
              variant="secondary"
              icon={soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              onClick={onToggleSound}
            >
              {soundEnabled ? "Critical Sound: ON" : "Critical Sound: OFF"}
            </Button>
          </div>
        }
      >
        <div className="ss-stack">
          <div className="ss-row-between">
            <div className="ss-row-wrap">
              {(["Critical", "High", "Medium", "Low"] as const).map((sev) => (
                <Button
                  key={sev}
                  size="sm"
                  variant={severity === sev ? "primary" : "secondary"}
                  onClick={() => setSeverity(severity === sev ? "" : sev)}
                >
                  {sev}: {counts[sev]}
                </Button>
              ))}
            </div>

            <div className="ss-row-wrap">
              <SearchField
                placeholder="Search alert ID, drone, type..."
                aria-label="Search alerts"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <div style={{ minWidth: 150 }}>
                <Select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  aria-label="Filter alerts by severity"
                >
                  <option value="">All severities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </Select>
              </div>
              <div style={{ minWidth: 170 }}>
                <Select
                  value={attackType}
                  onChange={(e) => setAttackType(e.target.value)}
                  aria-label="Filter alerts by attack type"
                >
                  <option value="">All attack types</option>
                  {attackTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          <DataTable
            rows={items}
            rowKey={(a) => a.id}
            newKeys={newKeys}
            empty={
              <EmptyState
                variant="shield"
                title="No matching alerts"
                description="Adjust severity or search filters, or run a simulation to generate test alerts."
              />
            }
            columns={[
              {
                key: "code",
                header: "Alert ID",
                render: (a) => (
                  <span className="ss-row-wrap" style={{ gap: 6 }}>
                    <code className="ss-mono">{a.alert_code}</code>
                    {a.simulated && <SimBadge label="SIM" />}
                  </span>
                ),
              },
              {
                key: "drone",
                header: "Drone",
                render: (a) =>
                  `${a.drone_name ?? "Fleet"} (${a.drone_code ?? "SYS"})`,
              },
              {
                key: "type",
                header: "Attack Type",
                render: (a) => <strong>{a.attack_type}</strong>,
              },
              {
                key: "sev",
                header: "Severity",
                render: (a) => <SeverityBadge severity={a.severity} />,
              },
              {
                key: "conf",
                header: "Confidence",
                render: (a) => (
                  <span className="ss-mono">
                    {a.confidence != null ? `${a.confidence}%` : "—"}
                  </span>
                ),
              },
              {
                key: "time",
                header: "Date & Time",
                render: (a) => (
                  <span className="ss-mono" style={{ fontSize: 12 }}>
                    {dateTime(a.created_at)}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (a) => <StatusBadge status={a.status} kind="alert" />,
              },
              {
                key: "actions",
                header: "Actions",
                render: (a) => (
                  <div className="ss-row-wrap" style={{ gap: 6 }}>
                    <Button
                      size="sm"
                      icon={<Eye size={13} />}
                      onClick={() => setSelected(a)}
                    >
                      Details
                    </Button>
                    {a.status === "Active" && (
                      <Button
                        size="sm"
                        icon={<Check size={13} />}
                        disabled={busyId === a.id || role === "viewer"}
                        viewerLocked={role === "viewer"}
                        onClick={() => void act(a.id, "acknowledge")}
                      >
                        Ack
                      </Button>
                    )}
                    {a.status !== "Resolved" && (
                      <Button
                        size="sm"
                        variant="primary"
                        icon={<CheckCheck size={13} />}
                        disabled={busyId === a.id || role === "viewer"}
                        viewerLocked={role === "viewer"}
                        onClick={() => void act(a.id, "resolve")}
                      >
                        Resolve
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </Card>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow={selected ? `ALERT · ${selected.alert_code}` : undefined}
        title={
          selected ? `${selected.alert_code} · ${selected.attack_type}` : ""
        }
        footer={
          selected && (
            <>
              {selected.status === "Active" && (
                <Button
                  disabled={busyId === selected.id || role === "viewer"}
                  viewerLocked={role === "viewer"}
                  onClick={() => {
                    void act(selected.id, "acknowledge");
                    setSelected(null);
                  }}
                >
                  Ack
                </Button>
              )}
              {selected.status !== "Resolved" && (
                <Button
                  variant="primary"
                  disabled={busyId === selected.id || role === "viewer"}
                  viewerLocked={role === "viewer"}
                  onClick={() => {
                    void act(selected.id, "resolve");
                    setSelected(null);
                  }}
                >
                  Resolve
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="ss-stack-sm">
            <div className="ss-row-wrap">
              <SeverityBadge severity={selected.severity} />
              <StatusBadge status={selected.status} kind="alert" />
              {selected.simulated && <SimBadge label="SIMULATED" />}
            </div>
            <p style={{ color: "var(--ink)" }}>{selected.description}</p>
            <dl className="ss-kv-grid">
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Drone</dt>
                <dd className="ss-kv-val">
                  {selected.drone_name} ({selected.drone_code})
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Confidence</dt>
                <dd className="ss-kv-val">
                  {selected.confidence != null
                    ? `${selected.confidence}%`
                    : "N/A"}
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Time</dt>
                <dd className="ss-kv-val">{dateTime(selected.created_at)}</dd>
              </div>
            </dl>
            <Badge tone="neutral">Source event #{selected.source_event_id ?? "—"}</Badge>
          </div>
        )}
      </Drawer>
    </div>
  );
}
