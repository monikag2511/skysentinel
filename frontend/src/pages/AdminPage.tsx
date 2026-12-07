import {
  BellRing,
  Lock,
  Network,
  Plane,
  Save,
  ScrollText,
  Unlock,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { Field, Input, Select } from "../components/ui/Field";
import { useToast } from "../context/ToastContext";
import { dateTime } from "../lib/format";
import type { AuditLogItem, NavSection, Thresholds } from "../types";

export function AdminPage({
  role,
  requestApi,
  onChanged,
  onNavigate,
}: {
  role: "viewer" | "operator";
  requestApi: (path: string, options?: RequestInit) => Promise<any>;
  onChanged: () => Promise<void>;
  onNavigate: (s: NavSection) => void;
}) {
  const { pushToast } = useToast();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [thresholds, setThresholds] = useState<Thresholds | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const [settingsRes, auditRes] = await Promise.all([
      requestApi("admin/settings"),
      requestApi("admin/audit-logs"),
    ]);
    setThresholds(settingsRes.thresholds);
    setAuditLogs(auditRes.items);
  }

  useEffect(() => {
    load().catch((e) => setError((e as Error).message));
  }, [role]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await requestApi("auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      setPassword("");
      const msg = `Signed in as ${res.username} (${res.role}).`;
      setNotice(msg);
      pushToast(msg, "success");
      await onChanged();
      await load();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestApi("auth/logout", { method: "POST" });
      const msg =
        "Signed out. Sensitive operations are now restricted (viewer mode).";
      setNotice(msg);
      pushToast(msg, "info");
      await onChanged();
      await load();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveThresholds(e: React.FormEvent) {
    e.preventDefault();
    if (!thresholds) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await requestApi("admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Sky-Command": "1" },
        body: JSON.stringify(thresholds),
      });
      setThresholds(res.thresholds);
      const msg =
        "Detection thresholds updated across all monitoring modules.";
      setNotice(msg);
      pushToast(msg, "success");
      await onChanged();
      await load();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  const thresholdMeta: {
    key: keyof Thresholds;
    label: string;
    min: number;
    max: number;
    step: number;
    helper: string;
  }[] = [
    {
      key: "deviation_threshold_m",
      label: "Route Deviation (m)",
      min: 25,
      max: 1000,
      step: 5,
      helper: "Corridor offset triggering deviation alert",
    },
    {
      key: "spoof_score_threshold",
      label: "ML Spoof Score (0-1)",
      min: 0.1,
      max: 0.99,
      step: 0.05,
      helper: "Random Forest probability threshold",
    },
    {
      key: "speed_threshold_kmh",
      label: "Max Speed (km/h)",
      min: 30,
      max: 300,
      step: 5,
      helper: "Physical velocity limit",
    },
    {
      key: "accel_threshold_ms2",
      label: "Max Accel (m/s²)",
      min: 1,
      max: 50,
      step: 0.1,
      helper: "IMU acceleration anomaly limit",
    },
    {
      key: "rate_limit_per_sec",
      label: "Packet Rate Limit (/s)",
      min: 1,
      max: 60,
      step: 1,
      helper: "Telemetry flood threshold per device",
    },
    {
      key: "low_battery_pct",
      label: "Low Battery Warning (%)",
      min: 5,
      max: 50,
      step: 1,
      helper: "Triggers fleet health battery warning",
    },
  ];

  return (
    <div className="ss-stack">
      {error && (
        <div className="ss-error-banner error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div
          className="ss-card ss-card-compact ss-card-tinted ss-card-tone-ok"
          role="status"
          style={{ color: "var(--ok-ink)", fontWeight: 600 }}
        >
          {notice}
        </div>
      )}

      <div className="ss-grid-2">
        <Card
          eyebrow="ADMIN AUTHENTICATION & ACCESS CONTROL"
          title={`Session Control (${role === "operator" ? "Administrator Unlocked" : "Read-Only Viewer"})`}
          actions={
            <Badge
              tone={role === "operator" ? "ok" : "warn"}
              icon={
                role === "operator" ? (
                  <Unlock size={13} />
                ) : (
                  <Lock size={13} />
                )
              }
            >
              {role}
            </Badge>
          }
        >
          <div className="ss-stack-sm">
            <p style={{ color: "var(--muted)", fontSize: 13.5 }}>
              Sensitive operations (drone CRUD, threshold changes, device
              blocking, attack simulation, recovery, alert resolution) require
              Administrator/Operator privileges. Use the operator password
              configured for this environment.
            </p>
            <form onSubmit={login} className="ss-stack-sm">
              <Field label="Username" htmlFor="admin-username">
                <Select
                  id="admin-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                >
                  <option value="admin">admin (Full Control)</option>
                  <option value="operator">operator (Full Control)</option>
                  <option value="viewer">viewer (Read-Only)</option>
                </Select>
              </Field>
              <Field label="Password" htmlFor="admin-password">
                <Input
                  id="admin-password"
                  type="password"
                  required
                  placeholder="Enter role password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <div className="ss-row-wrap">
                <Button variant="primary" type="submit" loading={busy}>
                  Admin Login
                </Button>
                <Button
                  variant="danger"
                  disabled={busy}
                  onClick={() => void logout()}
                >
                  Logout (Lock Controls)
                </Button>
              </div>
            </form>
          </div>
        </Card>

        <Card
          eyebrow="DETECTION THRESHOLD CONFIGURATION"
          title="Security & ML Thresholds"
        >
          {thresholds && (
            <form onSubmit={saveThresholds} className="ss-stack-sm">
              <div className="ss-grid-2">
                {thresholdMeta.map((item) => (
                  <Field
                    key={item.key}
                    label={item.label}
                    htmlFor={`thresh-${item.key}`}
                    helper={item.helper}
                  >
                    <Input
                      id={`thresh-${item.key}`}
                      type="number"
                      min={item.min}
                      max={item.max}
                      step={item.step}
                      value={thresholds[item.key]}
                      onChange={(e) =>
                        setThresholds({
                          ...thresholds,
                          [item.key]: Number(e.target.value),
                        })
                      }
                    />
                    <input
                      type="range"
                      aria-label={`${item.label} slider`}
                      min={item.min}
                      max={item.max}
                      step={item.step}
                      value={thresholds[item.key]}
                      onChange={(e) =>
                        setThresholds({
                          ...thresholds,
                          [item.key]: Number(e.target.value),
                        })
                      }
                      style={{ accentColor: "var(--brand-600)", width: "100%" }}
                    />
                  </Field>
                ))}
              </div>
              <Button
                variant="primary"
                type="submit"
                loading={busy}
                disabled={role === "viewer"}
                viewerLocked={role === "viewer"}
                icon={<Save size={15} />}
              >
                Save Thresholds
              </Button>
            </form>
          )}
        </Card>
      </div>

      <Card eyebrow="ADMINISTRATIVE QUICK LINKS" title="Module Shortcuts">
        <div className="ss-row-wrap">
          <Button
            icon={<Plane size={15} />}
            onClick={() => onNavigate("drones")}
          >
            Manage Registered Drones
          </Button>
          <Button
            icon={<Network size={15} />}
            onClick={() => onNavigate("network")}
          >
            Manage Trusted Devices
          </Button>
          <Button
            icon={<BellRing size={15} />}
            onClick={() => onNavigate("alerts")}
          >
            Manage Security Alerts
          </Button>
          <Button
            icon={<ScrollText size={15} />}
            onClick={() => onNavigate("logs")}
          >
            View Security Events
          </Button>
        </div>
      </Card>

      <Card
        eyebrow="SYSTEM ACTIVITY AUDIT"
        title={`Administrator & System Activity (${auditLogs.length})`}
      >
        <DataTable
          rows={auditLogs}
          rowKey={(a) => a.id}
          columns={[
            {
              key: "time",
              header: "Time (UTC)",
              render: (a) => (
                <span className="ss-mono" style={{ fontSize: 12 }}>
                  {dateTime(a.time)}
                </span>
              ),
            },
            { key: "actor", header: "Actor", render: (a) => a.actor },
            {
              key: "action",
              header: "Action",
              render: (a) => <code className="ss-mono">{a.action}</code>,
            },
            { key: "target", header: "Target", render: (a) => a.target },
            { key: "detail", header: "Detail", render: (a) => a.detail },
          ]}
        />
      </Card>
    </div>
  );
}
