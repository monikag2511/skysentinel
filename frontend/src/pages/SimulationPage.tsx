import {
  Activity,
  FlaskConical,
  KeyRound,
  LifeBuoy,
  MapPinOff,
  Radio,
  ShieldAlert,
  WifiOff,
} from "lucide-react";
import { useState } from "react";
import { SeverityBadge, SimBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Field, Select } from "../components/ui/Field";
import { Stepper } from "../components/ui/Stepper";
import { useToast } from "../context/ToastContext";
import type { Drone, SimulationResult } from "../types";

const ATTACK_OPTIONS = [
  {
    key: "gps_spoofing",
    label: "GPS Spoofing Attack",
    severity: "Critical",
    desc: "Injects spoofed coordinates, high speed, and low signal strength across consecutive frames to trigger ML detection and Attitude Hold.",
  },
  {
    key: "unauthorized_device",
    label: "Unauthorized Device Access",
    severity: "High",
    desc: "Transmits telemetry from an unknown node UID (UNKNOWN-NODE-FF) without cryptographic trust.",
  },
  {
    key: "packet_injection",
    label: "Packet Injection Attempt",
    severity: "High",
    desc: "Modifies encrypted telemetry ciphertext in transit to fail AES-256-GCM authentication tag checks.",
  },
  {
    key: "replay_attack",
    label: "Replay Attack",
    severity: "Medium",
    desc: "Re-submits a previously accepted sequence number to test anti-replay protection.",
  },
  {
    key: "suspicious_traffic",
    label: "Suspicious Network Traffic",
    severity: "Critical",
    desc: "Triggers a packet flood exceeding rate limits alongside a simulated MITM probe.",
  },
  {
    key: "abnormal_location",
    label: "Abnormal Drone Location Changes",
    severity: "Critical",
    desc: "Generates a sudden 500m+ coordinate jump outside the planned corridor and flags route deviation.",
  },
  {
    key: "comm_interruption",
    label: "Communication Interruption",
    severity: "Critical",
    desc: "Simulates control-link RF heartbeat loss and engages fail-safe Attitude Hold with Return to Home recommendation.",
  },
];

function attackIcon(key: string) {
  switch (key) {
    case "gps_spoofing":
      return <Radio size={18} />;
    case "unauthorized_device":
      return <KeyRound size={18} />;
    case "packet_injection":
      return <ShieldAlert size={18} />;
    case "replay_attack":
      return <Activity size={18} />;
    case "suspicious_traffic":
      return <FlaskConical size={18} />;
    case "abnormal_location":
      return <MapPinOff size={18} />;
    default:
      return <WifiOff size={18} />;
  }
}

export function SimulationPage({
  fleet,
  role,
  requestApi,
  onChanged,
  onNavigateRecovery,
}: {
  fleet: Drone[];
  role: "viewer" | "operator";
  requestApi: (path: string, options?: RequestInit) => Promise<any>;
  onChanged: () => Promise<void>;
  onNavigateRecovery: () => void;
}) {
  const { pushToast } = useToast();
  const [droneId, setDroneId] = useState(fleet[0]?.id ?? 0);
  const [busyKey, setBusyKey] = useState("");
  const [lastResult, setLastResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState("");

  async function trigger(attackKey: string) {
    setBusyKey(attackKey);
    setError("");
    try {
      const res: SimulationResult = await requestApi("simulations/run", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Sky-Command": "1" },
        body: JSON.stringify({ drone_id: droneId, attack_type: attackKey }),
      });
      setLastResult(res);
      pushToast(
        `Simulation finished: ${ATTACK_OPTIONS.find((a) => a.key === res.attack_type)?.label ?? res.attack_type}`,
        "warn",
      );
      await onChanged();
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setBusyKey("");
    }
  }

  return (
    <div className="ss-stack">
      <Card
        eyebrow="CONTROLLED CYBER RANGE · [SIMULATED EVENTS ONLY]"
        title="Attack Simulation Centre"
        actions={
          <Field label="Target Drone" htmlFor="sim-target-drone">
            <Select
              id="sim-target-drone"
              value={droneId}
              onChange={(e) => setDroneId(Number(e.target.value))}
              aria-label="Simulation target drone"
            >
              {fleet.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code ?? `DRN-00${d.id + 1}`} · {d.name} ({d.mode})
                </option>
              ))}
            </Select>
          </Field>
        }
      >
        <div className="ss-stack-sm">
          <div
            className="ss-row-wrap"
            style={{
              padding: "8px 12px",
              borderRadius: "var(--r-sm)",
              background: "var(--warn-soft)",
              color: "var(--warn-ink)",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            <SimBadge label="SIMULATED" />
            <span>Sandbox — no real aircraft are affected</span>
          </div>
          <p style={{ color: "var(--ink-2)" }}>
            All actions here are clearly tagged <strong>[SIMULATED]</strong>. Each
            simulation executes the full end-to-end pipeline: activity
            generation, ML/crypto/network analysis, threat classification,
            security alert creation, dashboard update, log persistence, and
            recovery recommendation.
          </p>
        </div>
      </Card>

      {error && (
        <div className="ss-error-banner error" role="alert">
          {error}
        </div>
      )}

      {lastResult && (
        <Card
          variant="tinted"
          tone="warn"
          eyebrow="[SIMULATED] EXECUTION TRACE"
          title={`Completed: ${ATTACK_OPTIONS.find((a) => a.key === lastResult.attack_type)?.label}`}
          actions={
            <Button
              variant="primary"
              icon={<LifeBuoy size={15} />}
              onClick={onNavigateRecovery}
            >
              Open Recovery Console
            </Button>
          }
        >
          <Stepper steps={lastResult.steps} />
        </Card>
      )}

      <div className="ss-grid-3">
        {ATTACK_OPTIONS.map((opt) => (
          <Card
            key={opt.key}
            compact
            variant="interactive"
            actions={
              <div className="ss-row-between" style={{ width: "100%" }}>
                <SimBadge label="SIMULATED" />
                <SeverityBadge severity={opt.severity} />
              </div>
            }
            footer={
              <Button
                variant="danger"
                style={{ width: "100%" }}
                loading={busyKey === opt.key}
                disabled={Boolean(busyKey) || role === "viewer"}
                viewerLocked={role === "viewer"}
                onClick={() => void trigger(opt.key)}
              >
                {busyKey === opt.key ? "Simulating…" : `Simulate ${opt.label}`}
              </Button>
            }
          >
            <div className="ss-stack-sm">
              <div className="ss-row-wrap" style={{ gap: 8 }}>
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "var(--r-sm)",
                    background: "var(--danger-soft)",
                    color: "var(--danger-ink)",
                    display: "grid",
                    placeItems: "center",
                  }}
                  aria-hidden="true"
                >
                  {attackIcon(opt.key)}
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--ink)" }}>
                  {opt.label}
                </h3>
              </div>
              <p style={{ color: "var(--muted)", fontSize: 13.5 }}>{opt.desc}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
