import { useEffect, useRef } from "react";
import { Archive } from "../../Archive";
import { SeverityBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { Select } from "../../components/ui/Field";
import { Timeline } from "../../components/ui/Timeline";
import { utcTime } from "../../lib/format";
import { severityMeta } from "../../lib/semantics";
import type { Drone, EventRow } from "../../types";

export function IncidentLedger({
  events,
  fleet,
  filter,
  role,
  busy,
  onChangeFilter,
  onAck,
}: {
  events: EventRow[];
  fleet: Drone[];
  filter: string;
  role: "viewer" | "operator";
  busy: boolean;
  onChangeFilter: (val: string) => void;
  onAck: (incidentId: number, droneId: number) => void;
}) {
  const seenIds = useRef<Set<number>>(new Set());
  const newIds = new Set<number>();
  if (seenIds.current.size > 0) {
    for (const e of events) {
      if (!seenIds.current.has(e.id)) newIds.add(e.id);
    }
  }
  useEffect(() => {
    for (const e of events) seenIds.current.add(e.id);
  }, [events]);

  return (
    <div id="ledger">
      <Card
        eyebrow="SECURITY HISTORY"
        title="Incident ledger"
        actions={
          <div style={{ minWidth: 170 }}>
            <Select
              aria-label="Filter ledger"
              value={filter}
              onChange={(e) => onChangeFilter(e.target.value)}
            >
              <option>All aircraft</option>
              <option>Selected aircraft</option>
            </Select>
          </div>
        }
      >
        {events.length === 0 ? (
          <EmptyState
            variant="shield"
            title="No incidents in current ledger"
            description="Run a scenario or switch aircraft filter to inspect historical security events."
          />
        ) : (
          <Timeline
            items={events.map((e) => {
              const aircraft = fleet.find((a) => a.id === e.drone)?.name ?? "";
              const sev = severityMeta(e.severity);
              return {
                key: e.id,
                tone: sev.tone === "info" ? "neutral" : sev.tone,
                time: `${utcTime(e.time)} UTC`,
                title: e.kind,
                isNew: newIds.has(e.id),
                meta: <SeverityBadge severity={e.severity} />,
                subtitle: `${aircraft} · ${e.detail}${e.score !== null ? ` Model score ${Math.round(e.score * 100)}%` : ""}`,
                action:
                  e.status === "Open" && role !== "viewer" ? (
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => onAck(e.id, e.drone)}
                    >
                      Acknowledge
                    </Button>
                  ) : (
                    <span
                      className="ss-mono"
                      style={{ fontSize: 12, color: "var(--muted)" }}
                    >
                      {e.status}
                    </span>
                  ),
              };
            })}
          />
        )}

        <Archive />
      </Card>
    </div>
  );
}
