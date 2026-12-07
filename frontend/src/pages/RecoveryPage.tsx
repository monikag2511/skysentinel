import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Badge,
  SimBadge,
  StatusBadge,
} from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { EmptyState } from "../components/ui/EmptyState";
import { ConfirmDialog } from "../components/ui/Modal";
import { useToast } from "../context/ToastContext";
import { utcTime } from "../lib/format";
import type { Drone, RecoveryItem } from "../types";

const ACTIONS = [
  {
    name: "Return to Home",
    desc: "Simulated autonomous navigation back to home coordinates along trusted corridor.",
  },
  {
    name: "Attitude Hold",
    desc: "Simulated inertial hover holding the last verified trusted GPS fix.",
  },
  {
    name: "Manual Override",
    desc: "Transfers simulated control authority to an authorized ground operator.",
  },
  {
    name: "Emergency Motor Disarm",
    desc: "Simulated emergency motor cut-off (simulation-only safety safeguard).",
  },
  {
    name: "Resume Patrol",
    desc: "Releases aircraft back into simulated normal patrol after threat clearance.",
  },
];

export function RecoveryPage({
  fleet,
  role,
  requestApi,
  onChanged,
}: {
  fleet: Drone[];
  role: "viewer" | "operator";
  requestApi: (path: string, options?: RequestInit) => Promise<any>;
  onChanged: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [history, setHistory] = useState<RecoveryItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [confirmDisarm, setConfirmDisarm] = useState<{
    droneId: number;
    recoveryId?: number;
    reason?: string;
  } | null>(null);

  async function load() {
    const res = await requestApi("recoveries");
    setHistory(res.items);
  }

  useEffect(() => {
    load().catch((e) => setError((e as Error).message));
  }, [fleet]);

  async function executeAction(
    droneId: number,
    action: string,
    recoveryId?: number,
    reason?: string,
  ) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await requestApi(`drones/${droneId}/recover`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Sky-Command": "1" },
        body: JSON.stringify({ action, recovery_id: recoveryId, reason }),
      });
      const msg = `Simulated recovery '${res.action}' completed (${res.status}). Aircraft mode: ${res.mode}.`;
      setNotice(msg);
      pushToast(msg, "success");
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

  function requestRecovery(
    droneId: number,
    action: string,
    recoveryId?: number,
    reason?: string,
  ) {
    if (action === "Emergency Motor Disarm") {
      setConfirmDisarm({ droneId, recoveryId, reason });
      return;
    }
    void executeAction(droneId, action, recoveryId, reason);
  }

  const pendingRecommendations = history.filter(
    (h) => h.status === "Recommended",
  );

  return (
    <div className="ss-stack">
      <Card
        eyebrow="AUTONOMOUS RECOVERY SYSTEM · [SIMULATED FAIL-SAFE]"
        title="Incident Recovery & Operator Override"
        actions={<SimBadge label="SIMULATED" />}
      >
        <p style={{ color: "var(--ink-2)" }}>
          All recovery actions are simulated safely in software unless
          integrated with verified hardware interlocks. Initiating recovery
          logs an alert and records the outcome.
        </p>
      </Card>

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

      {pendingRecommendations.length > 0 && (
        <Card
          variant="tinted"
          tone="danger"
          eyebrow="RECOMMENDED ACTIONS"
          title={`Active Recovery Recommendations (${pendingRecommendations.length})`}
        >
          <div className="ss-stack-sm">
            {pendingRecommendations.map((rec) => (
              <Card key={rec.id} compact>
                <div className="ss-stack-sm">
                  <div className="ss-row-wrap">
                    <strong>
                      {rec.drone_name} ({rec.drone_code})
                    </strong>
                    <span>Recommended:</span>
                    <Badge tone="warn">{rec.recommended_action}</Badge>
                  </div>
                  <p style={{ color: "var(--muted)", fontSize: 13.5 }}>
                    {rec.recommendation_reason}
                  </p>
                  <div className="ss-row-wrap">
                    {ACTIONS.slice(0, 4).map((act) => (
                      <Button
                        key={act.name}
                        variant={
                          act.name === rec.recommended_action
                            ? "primary"
                            : act.name === "Emergency Motor Disarm"
                              ? "danger"
                              : "secondary"
                        }
                        disabled={busy || role === "viewer"}
                        viewerLocked={role === "viewer"}
                        onClick={() =>
                          requestRecovery(
                            rec.drone_id,
                            act.name,
                            rec.id,
                            rec.recommendation_reason,
                          )
                        }
                      >
                        {act.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}

      <Card
        eyebrow="FLEET RECOVERY CONTROLS"
        title="Per-Drone Recovery Controls"
      >
        <div className="ss-grid-3">
          {fleet.map((d) => (
            <Card
              key={d.id}
              compact
              title={d.name}
              actions={<StatusBadge status={d.mode} kind="mode" />}
              description={`GPS: ${d.gps_status ?? "Connected"} · Comms: ${d.comm_status ?? "Encrypted"}`}
            >
              <div className="ss-stack-sm">
                {ACTIONS.map((act) => (
                  <Button
                    key={act.name}
                    variant={
                      act.name === "Emergency Motor Disarm"
                        ? "danger"
                        : act.name === "Return to Home"
                          ? "primary"
                          : "secondary"
                    }
                    disabled={busy || role === "viewer"}
                    viewerLocked={role === "viewer"}
                    title={act.desc}
                    icon={
                      act.name === "Return to Home" ? (
                        <ShieldCheck size={14} />
                      ) : undefined
                    }
                    onClick={() => requestRecovery(d.id, act.name)}
                  >
                    {act.name}
                  </Button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </Card>

      <Card
        eyebrow="RECOVERY AUDIT TRAIL"
        title={`Recovery History (${history.length})`}
      >
        <DataTable
          rows={history}
          rowKey={(r) => r.id}
          empty={
            <EmptyState
              variant="shield"
              description="No recovery commands have been issued yet."
            />
          }
          columns={[
            {
              key: "time",
              header: "Time (UTC)",
              render: (r) => (
                <span className="ss-mono" style={{ fontSize: 12.5 }}>
                  {utcTime(r.created_at)}
                </span>
              ),
            },
            {
              key: "drone",
              header: "Drone",
              render: (r) => (
                <span className="ss-row-wrap" style={{ gap: 6 }}>
                  <span>{r.drone_name}</span>
                  {r.simulated && <SimBadge label="SIM" />}
                </span>
              ),
            },
            {
              key: "rec",
              header: "Recommended",
              render: (r) => r.recommended_action,
            },
            {
              key: "sel",
              header: "Selected Action",
              render: (r) => r.selected_action ?? "Pending",
            },
            {
              key: "status",
              header: "Status",
              render: (r) => (
                <Badge
                  tone={
                    r.status === "Successful"
                      ? "ok"
                      : r.status === "Failed"
                        ? "danger"
                        : "warn"
                  }
                >
                  {r.status}
                </Badge>
              ),
            },
            { key: "detail", header: "Reason / Outcome", render: (r) => r.detail },
          ]}
        />
      </Card>

      <ConfirmDialog
        open={Boolean(confirmDisarm)}
        danger
        busy={busy}
        title="Confirm Emergency Motor Disarm"
        message="This simulated safeguard immediately cuts rotor power for the selected aircraft and records an emergency disarm event. Proceed?"
        confirmLabel="Confirm Disarm"
        onCancel={() => setConfirmDisarm(null)}
        onConfirm={() => {
          if (confirmDisarm) {
            void executeAction(
              confirmDisarm.droneId,
              "Emergency Motor Disarm",
              confirmDisarm.recoveryId,
              confirmDisarm.reason,
            );
          }
          setConfirmDisarm(null);
        }}
      />
    </div>
  );
}
