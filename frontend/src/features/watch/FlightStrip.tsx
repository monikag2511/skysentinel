import { Lock, Pause, Play, RotateCcw, Zap } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Field, Select } from "../../components/ui/Field";
import { Meter } from "../../components/ui/Meter";
import { INSTRUMENTS, SCENARIOS } from "../../lib/config";
import type { Drone } from "../../types";
import "./watch.css";

export function FlightStrip({
  drone,
  role,
  scenario,
  busy,
  live,
  notice,
  onChangeScenario,
  onRunScenario,
  onTogglePatrol,
  onBaseAction,
}: {
  drone: Drone;
  role: "viewer" | "operator";
  scenario: string;
  busy: boolean;
  live: boolean;
  notice: string;
  onChangeScenario: (val: string) => void;
  onRunScenario: () => void;
  onTogglePatrol: () => void;
  onBaseAction: () => void;
}) {
  const latest = drone.track.at(-1);

  return (
    <aside className="ss-card card ss-flight-strip">
      <div>
        <div className="ss-eyebrow">FLIGHT STRIP &nbsp; / &nbsp; 00{drone.id + 1}</div>
        <h2 className="ss-card-title" style={{ fontSize: 21, marginTop: 4 }}>
          {drone.name}
        </h2>
      </div>

      <dl className="ss-instruments">
        {INSTRUMENTS.map(([key, label, unit]) => {
          const raw = latest
            ? latest.reading[key].toFixed(
                key === "latitude" || key === "longitude" ? 4 : 1,
              )
            : "0.0";
          return (
            <div key={key} className="ss-instrument-tile">
              <dt>{label}</dt>
              <dd>
                {raw} <em>{unit}</em>
                {key === "signal" && (
                  <div style={{ marginTop: 4 }}>
                    <Meter
                      value={latest ? latest.reading.signal : 0}
                      tone="brand"
                      label="GPS signal strength"
                    />
                  </div>
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {role === "viewer" && (
        <p className="ss-viewer-lock">
          <Lock size={14} aria-hidden="true" />
          <span>Viewer access · flight controls locked</span>
        </p>
      )}

      <fieldset className="ss-controls controls" disabled={role === "viewer"}>
        <Field label="Demo scenario" htmlFor="scenario">
          <Select
            id="scenario"
            value={scenario}
            onChange={(e) => onChangeScenario(e.target.value)}
          >
            {SCENARIOS.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>

        <Button
          variant="primary"
          disabled={busy || drone.mode !== "Patrol"}
          loading={busy}
          icon={<Zap size={15} />}
          onClick={onRunScenario}
        >
          Run scenario
        </Button>

        {drone.mode === "Patrol" ? (
          <Button
            variant="secondary"
            disabled={busy}
            icon={live ? <Pause size={15} /> : <Play size={15} />}
            onClick={onTogglePatrol}
          >
            {live ? "Pause patrol" : "Start continuous patrol"}
          </Button>
        ) : (
          <Button
            variant="secondary"
            disabled={busy}
            icon={<RotateCcw size={15} />}
            onClick={onBaseAction}
          >
            {drone.mode === "At base" ? "Resume patrol" : "Return to base"}
          </Button>
        )}

        <div className="ss-strip-status" role="status">
          {busy ? "Updating flight record…" : notice || drone.mode}
        </div>
      </fieldset>
    </aside>
  );
}
