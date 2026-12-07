import { CheckCircle2, Cpu, Eye, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { BarList } from "../components/charts/BarList";
import { ConfusionMatrix } from "../components/charts/ConfusionMatrix";
import { SeverityBadge, StatusBadge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { Drawer } from "../components/ui/Drawer";
import { EmptyState } from "../components/ui/EmptyState";
import { Select } from "../components/ui/Field";
import { RingGauge } from "../components/ui/Meter";
import { SkeletonPage } from "../components/ui/Skeleton";
import { StatCard } from "../components/ui/StatCard";
import { utcTime } from "../lib/format";
import type { Drone, MlAnalysisResponse, MlPrediction } from "../types";

export function MlAnalysisPage({
  fleet,
  requestApi,
}: {
  fleet: Drone[];
  requestApi: (path: string) => Promise<any>;
}) {
  const [data, setData] = useState<MlAnalysisResponse | null>(null);
  const [droneFilter, setDroneFilter] = useState("");
  const [clsFilter, setClsFilter] = useState("");
  const [selectedPred, setSelectedPred] = useState<MlPrediction | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (droneFilter) params.set("drone_id", droneFilter);
    if (clsFilter) params.set("classification", clsFilter);
    requestApi("ml/analysis?" + params.toString())
      .then((res) => {
        setData(res);
        setError("");
      })
      .catch((e) => setError((e as Error).message));
  }, [droneFilter, clsFilter, fleet]);

  if (error) {
    return (
      <div className="ss-error-banner error" role="alert">
        {error}
      </div>
    );
  }
  if (!data) {
    return (
      <SkeletonPage
        kpis={6}
        srText="Loading Random Forest evaluation and telemetry classifications…"
      />
    );
  }

  const ev = data.evaluation;
  const spoofMetrics = ev.metrics["1"];
  const importanceEntries = Object.entries(ev.importance).sort(
    (a, b) => b[1] - a[1],
  );

  return (
    <div className="ss-stack">
      <div className="ss-kpi-grid">
        <StatCard
          label="MODEL ACCURACY"
          value={ev.accuracy * 100}
          digits={2}
          suffix="%"
          sub={`${ev.train} train / ${ev.test} held-out`}
          tone="ok"
          icon={<RingGauge value={ev.accuracy * 100} size={32} stroke={3.5} />}
        />
        <StatCard
          label="PRECISION (SPOOFED)"
          value={spoofMetrics.precision * 100}
          digits={2}
          suffix="%"
          sub="Random Forest (100 trees)"
          tone="ok"
          icon={<RingGauge value={spoofMetrics.precision * 100} size={32} stroke={3.5} />}
        />
        <StatCard
          label="RECALL (SPOOFED)"
          value={spoofMetrics.recall * 100}
          digits={2}
          suffix="%"
          sub="Flight-level holdout"
          tone="ok"
          icon={<RingGauge value={spoofMetrics.recall * 100} size={32} stroke={3.5} />}
        />
        <StatCard
          label="F1-SCORE"
          value={spoofMetrics["f1-score"]}
          digits={4}
          sub={`Seed ${ev.seed}`}
          tone="ok"
          icon={<Cpu size={16} />}
        />
        <StatCard
          label="LIVE NORMAL PREDICTIONS"
          value={data.live_counts.normal}
          sub={`Of ${data.live_counts.total} telemetry fixes`}
          tone="neutral"
          icon={<CheckCircle2 size={16} />}
        />
        <StatCard
          label="LIVE SPOOFED PREDICTIONS"
          value={data.live_counts.spoofed}
          sub="GPS Spoofing detections"
          tone={data.live_counts.spoofed > 0 ? "danger" : "ok"}
          icon={<ShieldAlert size={16} />}
        />
      </div>

      <div className="ss-grid-2">
        <Card
          eyebrow={`HELD-OUT EVALUATION (N=${ev.test})`}
          title="Confusion Matrix"
        >
          <ConfusionMatrix matrix={ev.confusion_matrix} />
        </Card>

        <Card eyebrow="SENSOR ATTRIBUTE WEIGHTS" title="Feature Importance">
          <BarList
            items={importanceEntries.map(([feat, val]) => ({
              label: feat.charAt(0).toUpperCase() + feat.slice(1),
              count: val,
              displayValue: `${(val * 100).toFixed(1)}%`,
              color: "var(--brand-600)",
            }))}
          />
        </Card>
      </div>

      <Card
        eyebrow="GPS SPOOFING DETECTION HISTORY"
        title={`Prediction History & Sensor Comparison (${data.predictions.length})`}
        actions={
          <div className="ss-row-wrap">
            <div style={{ minWidth: 160 }}>
              <Select
                value={droneFilter}
                onChange={(e) => setDroneFilter(e.target.value)}
                aria-label="Filter predictions by drone"
              >
                <option value="">All drones</option>
                {fleet.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </Select>
            </div>
            <div style={{ minWidth: 180 }}>
              <Select
                value={clsFilter}
                onChange={(e) => setClsFilter(e.target.value)}
                aria-label="Filter predictions by classification"
              >
                <option value="">All classifications</option>
                <option value="Normal">Normal</option>
                <option value="GPS Spoofed">GPS Spoofed</option>
              </Select>
            </div>
          </div>
        }
      >
        <DataTable
          rows={data.predictions}
          rowKey={(p) => p.id}
          empty={
            <EmptyState
              variant="radar"
              description="No predictions match the active filters."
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
            { key: "drone", header: "Drone", render: (p) => p.drone_name },
            {
              key: "cls",
              header: "Classification",
              render: (p) => (
                <StatusBadge
                  status={
                    p.classification === "GPS Spoofed"
                      ? "GPS Spoofed"
                      : "Normal"
                  }
                  kind="security"
                />
              ),
            },
            {
              key: "conf",
              header: "Confidence",
              render: (p) => (
                <span className="ss-mono" style={{ fontSize: 12.5 }}>
                  {Number(p.confidence).toFixed(1)}% (ML{" "}
                  {(p.score * 100).toFixed(0)}%)
                </span>
              ),
            },
            {
              key: "sev",
              header: "Severity",
              render: (p) => <SeverityBadge severity={p.severity} />,
            },
            {
              key: "offset",
              header: "Offset",
              render: (p) => (
                <span className="ss-mono">
                  {Number(p.deviation_m).toFixed(1)} m
                </span>
              ),
            },
            {
              key: "reason",
              header: "Reason",
              render: (p) => (
                <span style={{ display: "block", maxWidth: 300 }}>
                  {p.reason}
                </span>
              ),
            },
            {
              key: "inspect",
              header: "Inspect",
              render: (p) => (
                <Button
                  size="sm"
                  icon={<Eye size={13} />}
                  onClick={() => setSelectedPred(p)}
                >
                  Details
                </Button>
              ),
            },
          ]}
        />
      </Card>

      <Drawer
        open={Boolean(selectedPred)}
        onClose={() => setSelectedPred(null)}
        eyebrow={
          selectedPred
            ? `INDIVIDUAL PREDICTION INSPECTOR · SEQ #${selectedPred.seq}`
            : undefined
        }
        title={
          selectedPred
            ? `${selectedPred.drone_name} · ${selectedPred.classification}`
            : ""
        }
      >
        {selectedPred && (
          <div className="ss-stack-sm">
            <p
              style={{
                fontWeight: 600,
                color:
                  selectedPred.classification === "GPS Spoofed"
                    ? "var(--danger-ink)"
                    : "var(--ok-ink)",
              }}
            >
              <strong>Reason:</strong> {selectedPred.reason}
            </p>
            <dl className="ss-kv-grid">
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">ML Spoof Probability</dt>
                <dd className="ss-kv-val">
                  {(selectedPred.score * 100).toFixed(1)}%
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Prediction Confidence</dt>
                <dd className="ss-kv-val">
                  {Number(selectedPred.confidence).toFixed(1)}%
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Threat Severity</dt>
                <dd className="ss-kv-val">{selectedPred.severity}</dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Corridor Deviation</dt>
                <dd className="ss-kv-val">
                  {Number(selectedPred.deviation_m).toFixed(1)} m
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">Speed / Accel / Gyro</dt>
                <dd className="ss-kv-val">
                  {selectedPred.reading.speed.toFixed(1)} km/h ·{" "}
                  {selectedPred.reading.acceleration.toFixed(2)} m/s² ·{" "}
                  {selectedPred.reading.gyroscope.toFixed(2)} rad/s
                </dd>
              </div>
              <div className="ss-kv-tile">
                <dt className="ss-kv-label">GPS Signal Strength</dt>
                <dd className="ss-kv-val">
                  {selectedPred.reading.signal.toFixed(1)}%
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Drawer>
    </div>
  );
}
