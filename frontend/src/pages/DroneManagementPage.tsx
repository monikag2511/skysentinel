import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { StatusBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { Field, Input, SearchField, Select } from "../components/ui/Field";
import { Meter } from "../components/ui/Meter";
import { useToast } from "../context/ToastContext";
import { useDebounce } from "../lib/hooks";
import type { DroneHealth } from "../types";

export function DroneManagementPage({
  role,
  requestApi,
  onChanged,
  onSelectMap,
}: {
  role: "viewer" | "operator";
  requestApi: (path: string, options?: RequestInit) => Promise<any>;
  onChanged: () => Promise<void>;
  onSelectMap: (id: number) => void;
}) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<DroneHealth[]>([]);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<DroneHealth | null>(null);
  const [editing, setEditing] = useState<DroneHealth | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    code: "",
    model_type: "Quad-Rotor UAV",
    battery: 98,
    altitude: 135,
    base_lat: 13.05,
    base_lon: 80.214,
  });

  async function load() {
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
    if (statusFilter) params.set("status", statusFilter);
    const data = await requestApi("drones?" + params.toString());
    setItems(data.items);
  }

  useEffect(() => {
    load().catch((e) => setError((e as Error).message));
  }, [debouncedQuery, statusFilter]);

  async function registerDrone(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const created = await requestApi("drones", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Sky-Command": "1" },
        body: JSON.stringify({
          name: form.name,
          code: form.code || undefined,
          model_type: form.model_type,
          battery: Number(form.battery),
          altitude: Number(form.altitude),
          base_lat: Number(form.base_lat),
          base_lon: Number(form.base_lon),
        }),
      });
      const msg = `Registered ${created.name} (${created.code}) with ID ${created.id}.`;
      setMessage(msg);
      pushToast(msg, "success");
      setForm({ ...form, name: "", code: "" });
      await load();
      await onChanged();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      await requestApi(`drones/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Sky-Command": "1" },
        body: JSON.stringify({
          name: editing.name,
          model_type: editing.model_type,
          battery: Number(editing.battery),
          altitude: Number(editing.altitude),
          is_active: editing.is_active,
        }),
      });
      const msg = `Updated ${editing.name}.`;
      setMessage(msg);
      pushToast(msg, "success");
      setEditing(null);
      await load();
      await onChanged();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  async function removeDrone(d: DroneHealth) {
    setBusy(true);
    setError("");
    try {
      await requestApi(`drones/${d.id}`, {
        method: "DELETE",
        headers: { "X-Sky-Command": "1" },
      });
      const msg = `Deleted ${d.name} (${d.code}).`;
      setMessage(msg);
      pushToast(msg, "success");
      if (selected?.id === d.id) setSelected(null);
      await load();
      await onChanged();
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ss-stack">
      {error && (
        <div className="ss-error-banner error" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div
          className="ss-card ss-card-compact ss-card-tinted ss-card-tone-ok"
          role="status"
          style={{ color: "var(--ok-ink)", fontWeight: 600 }}
        >
          {message}
        </div>
      )}

      <div className="ss-grid-2">
        <Card eyebrow="FLEET PROVISIONING" title="Register New Drone">
          <form onSubmit={registerDrone} className="ss-stack-sm">
            <Field label="Drone Name" htmlFor="reg-drone-name">
              <Input
                id="reg-drone-name"
                required
                placeholder="e.g. Delta-Hawk"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <div className="ss-grid-2">
              <Field label="Unique Code (optional)" htmlFor="reg-drone-code">
                <Input
                  id="reg-drone-code"
                  placeholder="Auto (DRN-004)"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              </Field>
              <Field label="Airframe Model" htmlFor="reg-drone-model">
                <Input
                  id="reg-drone-model"
                  required
                  value={form.model_type}
                  onChange={(e) =>
                    setForm({ ...form, model_type: e.target.value })
                  }
                />
              </Field>
            </div>
            <div className="ss-grid-2">
              <Field label="Battery (%)" htmlFor="reg-drone-bat">
                <Input
                  id="reg-drone-bat"
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={form.battery}
                  onChange={(e) =>
                    setForm({ ...form, battery: Number(e.target.value) })
                  }
                />
              </Field>
              <Field label="Altitude (m)" htmlFor="reg-drone-alt">
                <Input
                  id="reg-drone-alt"
                  type="number"
                  min={0}
                  max={5000}
                  value={form.altitude}
                  onChange={(e) =>
                    setForm({ ...form, altitude: Number(e.target.value) })
                  }
                />
              </Field>
            </div>
            <div className="ss-grid-2">
              <Field label="Base Latitude" htmlFor="reg-drone-lat">
                <Input
                  id="reg-drone-lat"
                  type="number"
                  step="0.0001"
                  value={form.base_lat}
                  onChange={(e) =>
                    setForm({ ...form, base_lat: Number(e.target.value) })
                  }
                />
              </Field>
              <Field label="Base Longitude" htmlFor="reg-drone-lon">
                <Input
                  id="reg-drone-lon"
                  type="number"
                  step="0.0001"
                  value={form.base_lon}
                  onChange={(e) =>
                    setForm({ ...form, base_lon: Number(e.target.value) })
                  }
                />
              </Field>
            </div>
            <Button
              variant="primary"
              type="submit"
              loading={busy}
              disabled={role === "viewer"}
              viewerLocked={role === "viewer"}
              icon={<Plus size={15} />}
            >
              {role === "viewer" ? "Operator Login Required" : "Register Drone"}
            </Button>
          </form>
        </Card>

        <Card
          eyebrow="DRONE DETAIL INSPECTOR"
          title={selected ? `${selected.name} (${selected.code})` : "Select a Drone"}
          actions={
            selected && <StatusBadge status={selected.security_status} kind="security" />
          }
        >
          {selected ? (
            <div className="ss-stack-sm">
              <dl className="ss-kv-grid">
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">Unique ID</dt>
                  <dd className="ss-kv-val">
                    #{selected.id} / {selected.code}
                  </dd>
                </div>
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">Security Status</dt>
                  <dd className="ss-kv-val">{selected.security_status}</dd>
                </div>
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">Battery</dt>
                  <dd className="ss-kv-val">{selected.battery}%</dd>
                  <Meter value={selected.battery} label="Battery" />
                </div>
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">Speed / Altitude</dt>
                  <dd className="ss-kv-val">
                    {selected.speed} km/h · {selected.altitude} m
                  </dd>
                </div>
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">Latitude</dt>
                  <dd className="ss-kv-val">{selected.latitude.toFixed(5)}°</dd>
                </div>
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">Longitude</dt>
                  <dd className="ss-kv-val">{selected.longitude.toFixed(5)}°</dd>
                </div>
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">GPS Connectivity</dt>
                  <dd className="ss-kv-val">{selected.gps_status}</dd>
                </div>
                <div className="ss-kv-tile">
                  <dt className="ss-kv-label">Comms Link</dt>
                  <dd className="ss-kv-val">{selected.comm_status}</dd>
                </div>
              </dl>
              <div className="ss-row-wrap">
                <Button
                  variant="primary"
                  icon={<MapPin size={15} />}
                  onClick={() => onSelectMap(selected.id)}
                >
                  Track on Live Map
                </Button>
                <Button
                  variant="secondary"
                  icon={<Pencil size={15} />}
                  disabled={role === "viewer"}
                  viewerLocked={role === "viewer"}
                  onClick={() => setEditing(selected)}
                >
                  Edit Details
                </Button>
              </div>
            </div>
          ) : (
            <EmptyState
              variant="radar"
              description="Choose any registered aircraft from the table below to inspect live coordinates, battery, GPS link, and security status."
            />
          )}
        </Card>
      </div>

      {editing && (
        <Card
          variant="tinted"
          tone="info"
          eyebrow={`EDIT DRONE · ${editing.code}`}
          title={`Update ${editing.name}`}
        >
          <form onSubmit={saveEdit} className="ss-row-wrap" style={{ alignItems: "flex-end" }}>
            <Field label="Name" htmlFor="edit-drone-name">
              <Input
                id="edit-drone-name"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </Field>
            <Field label="Model" htmlFor="edit-drone-model">
              <Input
                id="edit-drone-model"
                value={editing.model_type}
                onChange={(e) =>
                  setEditing({ ...editing, model_type: e.target.value })
                }
              />
            </Field>
            <Field label="Battery %" htmlFor="edit-drone-bat">
              <Input
                id="edit-drone-bat"
                type="number"
                value={editing.battery}
                onChange={(e) =>
                  setEditing({ ...editing, battery: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Altitude (m)" htmlFor="edit-drone-alt">
              <Input
                id="edit-drone-alt"
                type="number"
                value={editing.altitude}
                onChange={(e) =>
                  setEditing({ ...editing, altitude: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Active" htmlFor="edit-drone-active">
              <Select
                id="edit-drone-active"
                value={editing.is_active ? "yes" : "no"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    is_active: e.target.value === "yes",
                  })
                }
              >
                <option value="yes">Active</option>
                <option value="no">Standby</option>
              </Select>
            </Field>
            <Button variant="primary" type="submit" loading={busy}>
              Save Changes
            </Button>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </form>
        </Card>
      )}

      <Card
        eyebrow="REGISTERED FLEET"
        title={`All Registered Drones (${items.length})`}
        actions={
          <div className="ss-row-wrap">
            <SearchField
              placeholder="Search name, code, model..."
              aria-label="Search drones"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div style={{ minWidth: 170 }}>
              <Select
                aria-label="Filter drone status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All statuses</option>
                <option value="Normal">Normal</option>
                <option value="GPS Spoofed">GPS Spoofed</option>
                <option value="Network Warning">Network Warning</option>
                <option value="Patrol">Patrol</option>
                <option value="At base">At base</option>
              </Select>
            </div>
          </div>
        }
      >
        <DataTable
          rows={items}
          rowKey={(d) => d.id}
          empty={
            <EmptyState
              variant="radar"
              description="No drones match the current search or status filter."
            />
          }
          columns={[
            {
              key: "code",
              header: "ID / Code",
              render: (d) => (
                <code className="ss-mono">
                  #{d.id} · {d.code}
                </code>
              ),
            },
            {
              key: "name",
              header: "Name",
              render: (d) => (
                <div>
                  <strong>{d.name}</strong>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>
                    {d.model_type}
                  </div>
                </div>
              ),
            },
            {
              key: "status",
              header: "Status",
              render: (d) => (
                <StatusBadge status={d.security_status} kind="security" />
              ),
            },
            {
              key: "battery",
              header: "Battery",
              render: (d) => (
                <div style={{ minWidth: 90 }}>
                  <span className="ss-mono">{d.battery}%</span>
                  <Meter value={d.battery} />
                </div>
              ),
            },
            {
              key: "speed",
              header: "Speed / Alt",
              render: (d) => (
                <span className="ss-mono" style={{ fontSize: 12.5 }}>
                  {d.speed} km/h · {d.altitude}m
                </span>
              ),
            },
            {
              key: "coords",
              header: "Coordinates",
              render: (d) => (
                <span className="ss-mono" style={{ fontSize: 12.5 }}>
                  {d.latitude.toFixed(4)}, {d.longitude.toFixed(4)}
                </span>
              ),
            },
            {
              key: "comms",
              header: "GPS / Comms",
              render: (d) => `${d.gps_status} / ${d.comm_status}`,
            },
            {
              key: "actions",
              header: "Actions",
              render: (d) => (
                <div className="ss-row-wrap" style={{ gap: 6 }}>
                  <Button size="sm" onClick={() => setSelected(d)}>
                    Details
                  </Button>
                  <Button
                    size="sm"
                    disabled={role === "viewer"}
                    viewerLocked={role === "viewer"}
                    onClick={() => setEditing(d)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    icon={<Trash2 size={13} />}
                    disabled={busy || role === "viewer" || items.length <= 1}
                    viewerLocked={role === "viewer"}
                    onClick={() => void removeDrone(d)}
                  >
                    Delete
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
