import { CheckCircle2, Cpu, Download, FileSpreadsheet, FileText, Network, Plane, Radar } from "lucide-react";
import { useEffect, useState } from "react";
import { BarList } from "../components/charts/BarList";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { SkeletonPage } from "../components/ui/Skeleton";
import { StatCard } from "../components/ui/StatCard";
import { useToast } from "../context/ToastContext";
import type { ReportsSummaryResponse } from "../types";

const INCLUDED_SECTIONS = [
  "1. Drone Activity Summary",
  "2. GPS Spoofing Detection Results",
  "3. Network Security Incidents",
  "4. Attack Statistics Breakdown",
  "5. Security Alert History",
  "6. Autonomous Recovery History",
  "7. Random Forest Evaluation Metrics",
];

export function ReportsPage({
  requestApi,
}: {
  requestApi: (path: string) => Promise<any>;
}) {
  const { pushToast } = useToast();
  const [summary, setSummary] = useState<ReportsSummaryResponse | null>(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState<"pdf" | "csv" | null>(null);
  const [downloaded, setDownloaded] = useState<"pdf" | "csv" | null>(null);

  useEffect(() => {
    requestApi("reports/summary")
      .then(setSummary)
      .catch((e) => setError((e as Error).message));
  }, []);

  async function downloadFile(format: "pdf" | "csv") {
    setDownloading(format);
    setError("");
    try {
      const response = await fetch(`/api/reports/export?format=${format}`);
      if (!response.ok) throw Error("Failed to generate report");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `skysentinel-security-report.${format}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloaded(format);
      pushToast(`Downloaded skysentinel-security-report.${format}`, "success");
      setTimeout(() => setDownloaded(null), 1500);
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
      pushToast(msg, "error");
    } finally {
      setDownloading(null);
    }
  }

  if (error && !summary) {
    return (
      <div className="ss-error-banner error" role="alert">
        {error}
      </div>
    );
  }
  if (!summary) {
    return (
      <SkeletonPage
        kpis={4}
        srText="Compiling security report preview…"
      />
    );
  }

  const attackEntries = Object.entries(summary.attack_stats).map(
    ([label, count]) => ({ label, count }),
  );

  return (
    <div className="ss-stack">
      <Card
        eyebrow="REPORT GENERATION ENGINE"
        title="Executive Security & Compliance Reports"
        description="Exports include drone activity summary, GPS spoofing detection results, network security incidents, attack statistics, alert history, recovery history, and Random Forest evaluation metrics."
        actions={
          <div className="ss-row-wrap">
            <Button
              variant="primary"
              loading={downloading === "pdf"}
              success={downloaded === "pdf"}
              icon={<Download size={15} />}
              onClick={() => void downloadFile("pdf")}
            >
              Download PDF Report
            </Button>
            <Button
              variant="secondary"
              loading={downloading === "csv"}
              success={downloaded === "csv"}
              icon={<FileSpreadsheet size={15} />}
              onClick={() => void downloadFile("csv")}
            >
              Download CSV Report
            </Button>
          </div>
        }
      >
        <div
          style={{
            padding: 16,
            borderRadius: "var(--r-md)",
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="ss-row-between" style={{ marginBottom: 10 }}>
            <span className="ss-eyebrow">
              <FileText size={13} aria-hidden="true" />
              DOCUMENT BLUEPRINT (7 SECTIONS)
            </span>
            <span className="ss-mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
              PDF 1.4 / RFC-4180 CSV
            </span>
          </div>
          <div className="ss-grid-3">
            {INCLUDED_SECTIONS.map((sec) => (
              <div
                key={sec}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "7px 10px",
                  borderRadius: "var(--r-sm)",
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                <CheckCircle2 size={14} style={{ color: "var(--ok)", flexShrink: 0 }} aria-hidden="true" />
                <span>{sec}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="ss-kpi-grid">
        <StatCard
          label="DRONE ACTIVITY"
          value={`${summary.overview.total_drones} Drones`}
          sub={`${summary.overview.active_drones} active · ${summary.overview.spoofed_drones} spoofed`}
          tone="neutral"
          icon={<Plane size={16} />}
        />
        <StatCard
          label="GPS DETECTION RESULTS"
          value={`${summary.gps_detection.normal_count} / ${summary.gps_detection.spoofed_count}`}
          sub={`Normal / Spoofed (${summary.gps_detection.deviation_count} deviations)`}
          tone="info"
          icon={<Radar size={16} />}
        />
        <StatCard
          label="NETWORK INCIDENTS"
          value={`${summary.network.threat_packets} Threats`}
          sub={`Of ${summary.network.total_packets} packets · ${summary.network.blocked_devices} blocked`}
          tone={summary.network.threat_packets > 0 ? "warn" : "ok"}
          icon={<Network size={16} />}
        />
        <StatCard
          label="ML PERFORMANCE"
          value={summary.ml_performance.accuracy * 100}
          digits={2}
          suffix="%"
          sub={`F1 ${summary.ml_performance.f1.toFixed(4)}`}
          tone="ok"
          icon={<Cpu size={16} />}
        />
      </div>

      <div className="ss-grid-2">
        <Card eyebrow="ATTACK BREAKDOWN" title="Attack Statistics">
          {attackEntries.length === 0 ? (
            <EmptyState
              variant="shield"
              description="No attacks recorded yet."
            />
          ) : (
            <BarList items={attackEntries} defaultColor="var(--chart-3)" />
          )}
        </Card>

        <Card
          eyebrow="RECENT RECOVERIES & ALERTS"
          title="Latest Records Included"
        >
          <p style={{ color: "var(--ink-2)" }}>
            {summary.alerts.length} alerts and {summary.recoveries.length}{" "}
            recovery actions staged for export.
          </p>
        </Card>
      </div>
    </div>
  );
}
