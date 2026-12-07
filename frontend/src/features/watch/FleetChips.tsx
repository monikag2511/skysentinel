import { StatusBadge } from "../../components/ui/Badge";
import { Meter } from "../../components/ui/Meter";
import type { Drone } from "../../types";
import "./watch.css";

export function FleetChips({
  fleet,
  selectedId,
  live,
  onSelect,
}: {
  fleet: Drone[];
  selectedId: number;
  live: boolean;
  onSelect: (id: number) => void;
}) {
  return (
    <div className="ss-fleet" role="group" aria-label="Select aircraft">
      {fleet.map((a) => {
        const active = a.id === selectedId;
        const battery = a.battery ?? 94;
        return (
          <button
            key={a.id}
            type="button"
            className="ss-fleet-chip"
            aria-pressed={active}
            onClick={() => onSelect(a.id)}
          >
            <div className="ss-row-between" style={{ gap: 8 }}>
              <span className="ss-eyebrow" style={{ color: "var(--muted)" }}>
                {a.code ?? `DRN / 00${a.id + 1}`}
              </span>
              {active && live && a.mode === "Patrol" && (
                <span
                  className="ss-live-dot"
                  title="Continuous patrol active"
                  aria-hidden="true"
                />
              )}
            </div>
            <strong style={{ fontSize: 15, color: "var(--ink)" }}>
              {a.name}
            </strong>
            <div className="ss-row-between" style={{ gap: 8 }}>
              <StatusBadge status={a.mode} kind="mode" />
              <span className="ss-mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                {Math.round(battery)}%
              </span>
            </div>
            <Meter value={battery} label={`${a.name} battery`} />
          </button>
        );
      })}
    </div>
  );
}
