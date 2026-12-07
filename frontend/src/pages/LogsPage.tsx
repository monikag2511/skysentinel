import { Download, Eye, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Archive } from "../Archive";
import { Badge, SeverityBadge, SimBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { Drawer } from "../components/ui/Drawer";
import { EmptyState } from "../components/ui/EmptyState";
import { DateField, SearchField, Select } from "../components/ui/Field";
import { dateTime } from "../lib/format";
import { useDebounce } from "../lib/hooks";
import type { Drone, EventRow } from "../types";

export function LogsPage({
  fleet,
  requestApi,
}: {
  fleet: Drone[];
  requestApi: (path: string) => Promise<any>;
}) {
  const [items, setItems] = useState<EventRow[]>([]);
  const [kinds, setKinds] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 200);
  const [droneId, setDroneId] = useState("");
  const [kind, setKind] = useState("");
  const [category, setCategory] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState<EventRow | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQ.trim()) params.set("q", debouncedQ.trim());
    if (droneId) params.set("drone_id", droneId);
    if (kind) params.set("attack_type", kind);
    if (category) params.set("category", category);
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    requestApi("logs?" + params.toString())
      .then((res) => {
        setItems(res.items);
        setKinds(res.kinds);
        setCategories(res.categories);
      })
      .catch(() => {});
  }, [debouncedQ, droneId, kind, category, dateFrom, dateTo, fleet]);

  function exportJson() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(items, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "skysentinel-security-logs.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function clearFilters() {
    setQ("");
    setDroneId("");
    setKind("");
    setCategory("");
    setDateFrom("");
    setDateTo("");
  }

  return (
    <div className="ss-stack">
      <Card
        eyebrow="SECURITY LOGS & INCIDENT HISTORY"
        title={`Complete Audit & Security Log (${items.length})`}
        actions={
          <Button
            variant="primary"
            icon={<Download size={15} />}
            onClick={exportJson}
          >
            Export Security History (JSON)
          </Button>
        }
      >
        <div className="ss-stack">
          <div className="ss-row-wrap">
            <SearchField
              placeholder="Search logs..."
              aria-label="Search logs"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <div style={{ minWidth: 145 }}>
              <Select
                value={droneId}
                onChange={(e) => setDroneId(e.target.value)}
                aria-label="Filter logs by drone"
              >
                <option value="">All drones</option>
                {fleet.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </div>
            <div style={{ minWidth: 145 }}>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter logs by category"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div style={{ minWidth: 165 }}>
              <Select
                value={kind}
                onChange={(e) => setKind(e.target.value)}
                aria-label="Filter logs by event type"
              >
                <option value="">All event types</option>
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </Select>
            </div>
            <div style={{ minWidth: 140 }}>
              <DateField
                aria-label="Log date from"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div style={{ minWidth: 140 }}>
              <DateField
                aria-label="Log date to"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <Button
              size="sm"
              variant="ghost"
              icon={<RotateCcw size={13} />}
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          </div>

          <DataTable
            rows={items}
            rowKey={(e) => e.id}
            empty={
              <EmptyState
                variant="radar"
                description="No security events match the selected filters."
              />
            }
            columns={[
              {
                key: "time",
                header: "Timestamp",
                render: (e) => (
                  <span className="ss-mono" style={{ fontSize: 12 }}>
                    {dateTime(e.time)}
                  </span>
                ),
              },
              { key: "drone", header: "Drone", render: (e) => e.drone_name },
              {
                key: "cat",
                header: "Category",
                render: (e) => (
                  <Badge tone="neutral">{e.category ?? "Telemetry"}</Badge>
                ),
              },
              {
                key: "kind",
                header: "Event / Attack",
                render: (e) => (
                  <span className="ss-row-wrap" style={{ gap: 6 }}>
                    <strong>{e.kind}</strong>
                    {e.simulated && <SimBadge label="SIM" />}
                  </span>
                ),
              },
              {
                key: "sev",
                header: "Severity",
                render: (e) => <SeverityBadge severity={e.severity} />,
              },
              { key: "status", header: "Status", render: (e) => e.status },
              {
                key: "detail",
                header: "Detail",
                render: (e) => (
                  <Button
                    size="sm"
                    icon={<Eye size={13} />}
                    onClick={() => setSelected(e)}
                  >
                    Inspect
                  </Button>
                ),
              },
            ]}
          />
        </div>
      </Card>

      <Card eyebrow="HISTORICAL ARCHIVE" title="Database Archive Lookup">
        <Archive />
      </Card>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow={selected ? `EVENT #${selected.id}` : undefined}
        title={selected ? `Incident #${selected.id} · ${selected.kind}` : ""}
      >
        {selected && (
          <div className="ss-stack-sm">
            <div className="ss-row-wrap">
              <SeverityBadge severity={selected.severity} />
              {selected.simulated && <SimBadge label="SIMULATED" />}
            </div>
            <p style={{ color: "var(--ink)" }}>{selected.detail}</p>
            <dl className="ss-kv-grid">
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Drone</dt>
                <dd className="ss-kv-val">{selected.drone_name ?? selected.drone}</dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Category</dt>
                <dd className="ss-kv-val">{selected.category ?? "Telemetry"}</dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Status</dt>
                <dd className="ss-kv-val">{selected.status}</dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Time</dt>
                <dd className="ss-kv-val">{dateTime(selected.time)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Drawer>
    </div>
  );
}
