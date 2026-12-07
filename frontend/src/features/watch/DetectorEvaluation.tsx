import { Cpu } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { StatCard } from "../../components/ui/StatCard";
import type { EvaluationReport } from "../../types";

export function DetectorEvaluation({
  evaluation,
  onToggle,
}: {
  evaluation: EvaluationReport | null;
  onToggle: () => void;
}) {
  const m = evaluation?.metrics["1"];

  return (
    <Card
      eyebrow="RANDOM FOREST BENCHMARK"
      title="Detector evaluation"
      actions={
        <Button
          variant="secondary"
          icon={<Cpu size={15} />}
          onClick={onToggle}
        >
          {evaluation ? "Hide results" : "View test results"}
        </Button>
      }
    >
      {evaluation && m && (
        <div className="ss-stack-sm">
          <div className="ss-kpi-grid">
            <StatCard
              label="PRECISION"
              value={m.precision * 100}
              digits={1}
              suffix="%"
              tone="ok"
            />
            <StatCard
              label="RECALL"
              value={m.recall * 100}
              digits={1}
              suffix="%"
              tone="ok"
            />
            <StatCard
              label="F1 SCORE"
              value={m["f1-score"]}
              digits={3}
              tone="info"
            />
            <StatCard
              label="TRAINING SET"
              value={evaluation.train}
              sub={`${evaluation.test} evaluation frames`}
              tone="neutral"
            />
          </div>

          <p style={{ fontSize: 13.5, color: "var(--ink-2)" }}>
            {evaluation.train} training samples · {evaluation.test} held-out
            samples · Precision {(m.precision * 100).toFixed(1)}% · Recall{" "}
            {(m.recall * 100).toFixed(1)}% · F1 {m["f1-score"].toFixed(3)}
          </p>
        </div>
      )}
    </Card>
  );
}
