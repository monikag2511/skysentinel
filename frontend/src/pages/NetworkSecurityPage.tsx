import {
  ArrowDownLeft,
  ArrowUpRight,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Badge, SimBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { Checkbox, Field, Input, Select } from "../components/ui/Field";
import { SkeletonPage } from "../components/ui/Skeleton";
import { StatCard } from "../components/ui/StatCard";
import { useToast } from "../context/ToastContext";
import { utcTime } from "../lib/format";
import type { NetworkDevice, NetworkOverviewResponse } from "../types";

function NetworkTopologyDiagram({
  devices,
  hasThreats,
}: {
  devices: NetworkDevice[];
  hasThreats: boolean;
}) {
  const shown = devices.slice(0, 6);
  return (
    <div
      aria-hidden="true"
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 14,
        padding: "12px 14px",
        borderRadius: "var(--r-md)",
        background: "var(--surface-2)",
        border: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          padding: "8px 12px",
          borderRadius: "var(--r-sm)",
          background: "var(--brand-600)",
          color: "#ffffff",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        GCS-CTRL-01
      </div>
      <span
        style={{
          width: 28,
          height: 2,
          background: hasThreats ? "var(--danger)" : "var(--ok)",
          borderRadius: 99,
        }}
      />
      <div className="ss-row-wrap">
        {shown.map((dv) => {
          const blocked = dv.status === "Blocked";
          return (
            <div
              key={dv.id}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 10px",
                borderRadius: "var(--r-sm)",
                background: blocked ? "var(--surface-sunken)" : "var(--surface)",
                border: `1px solid ${blocked ? "var(--border-strong)" : "rgba(18,165,148,0.4)"}`,
                color: blocked ? "var(--muted)" : "var(--ink)",
                fontFamily: "var(--font-mono)",
                fontSize: 11.5,
              }}
            >
              {blocked ? <Lock size={12} /> : <Unlock size={12} style={{ color: "var(--ok)" }} />}
              <span>{dv.device_uid}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function NetworkSecurityPage({
  role,
  requestApi,
  onChanged,
}: {
  role: "viewer" | "operator";
  requestApi: (path: string, options?: RequestInit) => Promise<any>;
  onChanged: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [data, setData] = useState<NetworkOverviewResponse | null>(null);
  const [direction, setDirection] = useState("");
  const [threatOnly, setThreatOnly] = useState(false);
  const [newUid, setNewUid] = useState("");
  const [newName, setNewName] = useState("");
  const [newIp, setNewIp] = useState("10.42.1.50");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (direction) params.set("direction", direction);
    if (threatOnly) params.set("threat_only", "true");
    const res = await requestApi("network/overview?" + params.toString());
    setData(res);
  }

  useEffect(() => {
    load().catch((e) => setError((e as Error).message));
  }, [direction, threatOnly]);

  async function toggleDevice(uid: string, action: "block" | "trust") {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await requestApi(`network/devices/${encodeURIComponent(uid)}/${action}`, {
        method: "POST",
        headers: { "X-Sky-Command": "1" },
      });
      const msg = `Device ${uid} marked as ${action === "block" ? "Blocked" : "Trusted"}.`;
      setNotice(msg);
      pushToast(msg, action === "block" ? "warn" : "success");
      await load();
      await onChanged();
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  async function addDevice(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestApi("network/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Sky-Command": "1" },
        body: JSON.stringify({
          device_uid: newUid,
          name: newName,
          ip_address: newIp,
        }),
      });
      setNewUid("");
      setNewName("");
      const msg = "Trusted device added.";
      setNotice(msg);
      pushToast(msg, "success");
      await load();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  if (!data) {
    return (
      <SkeletonPage
        kpis={4}
        srText="Loading network telemetry & cipher state…"
      />
    );
  }
  const s = data.summary;
  const threatFlags =
    s.threat_counts.packet_injection + s.threat_counts.mitm_suspected;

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

      <div className="ss-kpi-grid">
        <StatCard
          label="AES-256-GCM ENCRYPTION"
          value={s.encrypted_pct}
          suffix="%"
          sub={`${s.total_packets} captured packets`}
          tone="ok"
          icon={<Lock size={16} />}
        />
        <StatCard
          label="AUTH INTEGRITY RATE"
          value={s.auth_integrity_pct}
          suffix="%"
          sub="AAD & nonce verified"
          tone="ok"
          icon={<ShieldCheck size={16} />}
        />
        <StatCard
          label="TRUSTED / BLOCKED NODES"
          value={`${s.trusted_count} / ${s.blocked_count}`}
          sub="Access control registry"
          tone="neutral"
        />
        <StatCard
          label="INJECTION / MITM FLAGS"
          value={`${s.threat_counts.packet_injection} / ${s.threat_counts.mitm_suspected}`}
          sub={`Replay: ${s.threat_counts.replay_attack} · Unauth: ${s.threat_counts.unauthorized}`}
          tone={threatFlags > 0 ? "danger" : "ok"}
          icon={<ShieldAlert size={16} />}
        />
      </div>

      <NetworkTopologyDiagram
        devices={data.devices}
        hasThreats={threatFlags > 0}
      />

      <div className="ss-grid-2">
        <Card eyebrow="ACCESS CONTROL REGISTRY" title="Trusted & Blocked Devices">
          <DataTable
            rows={data.devices}
            rowKey={(dv) => dv.id}
            columns={[
              {
                key: "uid",
                header: "Device UID",
                render: (dv) => <code className="ss-mono">{dv.device_uid}</code>,
              },
              {
                key: "name",
                header: "Name / IP",
                render: (dv) => (
                  <div>
                    <strong>{dv.name}</strong>
                    <div className="ss-mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                      {dv.ip_address} · {dv.mac_address}
                    </div>
                  </div>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (dv) => (
                  <Badge tone={dv.status === "Blocked" ? "danger" : "ok"}>
                    {dv.status}
                  </Badge>
                ),
              },
              {
                key: "action",
                header: "Action",
                render: (dv) =>
                  dv.status === "Trusted" ? (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy || role === "viewer"}
                      viewerLocked={role === "viewer"}
                      onClick={() => void toggleDevice(dv.device_uid, "block")}
                    >
                      Block
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={busy || role === "viewer"}
                      viewerLocked={role === "viewer"}
                      onClick={() => void toggleDevice(dv.device_uid, "trust")}
                    >
                      Trust
                    </Button>
                  ),
              },
            ]}
          />
        </Card>

        <Card eyebrow="WHITELIST PROVISIONING" title="Register Trusted Device">
          <form onSubmit={addDevice} className="ss-stack-sm">
            <Field label="Device UID" htmlFor="net-uid">
              <Input
                id="net-uid"
                required
                placeholder="e.g. RELAY-NODE-04"
                value={newUid}
                onChange={(e) => setNewUid(e.target.value)}
              />
            </Field>
            <Field label="Device Label" htmlFor="net-name">
              <Input
                id="net-name"
                required
                placeholder="e.g. Field Relay Station"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </Field>
            <Field label="IP Address" htmlFor="net-ip">
              <Input
                id="net-ip"
                required
                value={newIp}
                onChange={(e) => setNewIp(e.target.value)}
              />
            </Field>
            <Button
              variant="primary"
              type="submit"
              loading={busy}
              disabled={role === "viewer"}
              viewerLocked={role === "viewer"}
              icon={<Plus size={15} />}
            >
              Add Trusted Device
            </Button>
          </form>
        </Card>
      </div>

      <Card
        eyebrow="SECURE COMMUNICATION & PACKET INSPECTOR"
        title={`Inbound & Outbound Traffic Stream (${data.packets.length})`}
        actions={
          <div className="ss-row-wrap">
            <Checkbox
              label="Threats only"
              checked={threatOnly}
              onChange={setThreatOnly}
            />
            <div style={{ minWidth: 150 }}>
              <Select
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
                aria-label="Filter traffic direction"
              >
                <option value="">All traffic</option>
                <option value="Inbound">Inbound</option>
                <option value="Outbound">Outbound</option>
              </Select>
            </div>
          </div>
        }
      >
        <DataTable
          rows={data.packets}
          rowKey={(p) => p.id}
          empty={
            <EmptyState
              variant="shield"
              description="No packets match the current filter."
            />
          }
          columns={[
            {
              key: "time",
              header: "Time (UTC)",
              render: (p) => (
                <span className="ss-mono" style={{ fontSize: 12.5 }}>
                  {utcTime(p.time)}
                </span>
              ),
            },
            {
              key: "dir",
              header: "Dir",
              render: (p) => (
                <span className="ss-row-wrap" style={{ gap: 5 }}>
                  {p.direction === "Inbound" ? (
                    <ArrowDownLeft size={14} style={{ color: "var(--brand-600)" }} aria-hidden="true" />
                  ) : (
                    <ArrowUpRight size={14} style={{ color: "var(--ok)" }} aria-hidden="true" />
                  )}
                  <span>{p.direction}</span>
                </span>
              ),
            },
            {
              key: "addr",
              header: "Source → Destination",
              render: (p) => (
                <code className="ss-mono" style={{ fontSize: 12 }}>
                  {p.src_addr} → {p.dst_addr}
                </code>
              ),
            },
            {
              key: "dev",
              header: "Device",
              render: (p) => <code className="ss-mono">{p.device_uid}</code>,
            },
            {
              key: "proto",
              header: "Size / Proto",
              render: (p) => (
                <span className="ss-mono" style={{ fontSize: 12 }}>
                  {p.packet_size} B · {p.protocol}
                </span>
              ),
            },
            {
              key: "auth",
              header: "Auth Status",
              render: (p) => (
                <Badge tone={p.auth_status === "Authenticated" ? "ok" : "danger"}>
                  {p.auth_status}
                </Badge>
              ),
            },
            {
              key: "detail",
              header: "Detail",
              render: (p) => (
                <span className="ss-row-wrap" style={{ gap: 6 }}>
                  <span>{p.detail}</span>
                  {p.simulated && <SimBadge label="SIM" />}
                </span>
              ),
            },
            {
              key: "block",
              header: "Block",
              render: (p) =>
                p.threat_type && p.device_uid !== "GCS-CTRL-01" ? (
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy || role === "viewer"}
                    viewerLocked={role === "viewer"}
                    onClick={() => void toggleDevice(p.device_uid, "block")}
                  >
                    Block
                  </Button>
                ) : null,
            },
          ]}
        />
      </Card>
    </div>
  );
}
