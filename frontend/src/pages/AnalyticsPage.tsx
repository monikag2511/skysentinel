import { Activity, Network, ShieldAlert, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { BarList } from "../components/charts/BarList";
import { Donut } from "../components/charts/Donut";
import { TrendChart } from "../components/charts/TrendChart";
import { Card } from "../components/ui/Card";
import { DateField, Select } from "../components/ui/Field";
import { SkeletonPage } from "../components/ui/Skeleton";
import { StatCard } from "../components/ui/StatCard";
import type { AnalyticsResponse, Drone } from "../types";

const SEVERITY_COLORS: Record<string, string> = {
  Critical: "var(--critical)",
  High: "var(--high)",
  Medium: "var(--warn)",
  Low: "var(--ok)",
};

export function AnalyticsPage({
  fleet,
  requestApi,
}: {
  fleet: Drone[];
  requestApi: (path: string) => Promise<any>;
}) {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [droneId, setDroneId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");

  useEffect(() => {
    const params = new URLSearchParams();
    if (droneId) params.set("drone_id", droneId);
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);
    requestApi("analytics?" + params.toString())
      .then(setData)
      .catch(() => {});
  }, [droneId, dateFrom, dateTo, fleet]);

  if (!data) {
    return (
      <SkeletonPage
        kpis={3}
        srText="Computing security analytics…"
      />
    );
  }

  const normalCount = data.gps_vs_normal.Normal;
  const spoofCount = data.gps_vs_normal["GPS Spoofed"];
  const totalTelemetry = normalCount + spoofCount;
  const spoofPct = totalTelemetry
    ? Math.round((spoofCount / totalTelemetry) * 100)
    : 0;

  return (
    <div className="ss-stack">
      <Card
        eyebrow="SECURITY ANALYTICS & VISUALIZATION"
        title="Threat Trends & Telemetry Distribution"
        actions={
          <div className="ss-row-wrap">
            <div style={{ minWidth: 150 }}>
              <Select
                value={droneId}
                onChange={(e) => setDroneId(e.target.value)}
                aria-label="Filter analytics by drone"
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
              <DateField
                aria-label="From date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div style={{ minWidth: 145 }}>
              <DateField
                aria-label="To date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <div style={{ minWidth: 130 }}>
              <Select
                value={period}
                onChange={(e) =>
                  setPeriod(e.target.value as "daily" | "weekly" | "monthly")
                }
                aria-label="Timeframe granularity"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
            </div>
          </div>
        }
      />

      <div className="ss-kpi-grid">
        <StatCard
          label="NORMAL GPS ACTIVITY"
          value={normalCount}
          sub={`${100 - spoofPct}% of analyzed frames`}
          tone="ok"
          icon={<ShieldCheck size={16} />}
        />
        <StatCard
          label="GPS SPOOFED ACTIVITY"
          value={spoofCount}
          sub={`${spoofPct}% spoof rate`}
          tone={spoofCount > 0 ? "danger" : "ok"}
          icon={<ShieldAlert size={16} />}
        />
        <StatCard
          label="NETWORK TRAFFIC (IN / OUT)"
          value={`${data.network_traffic.Inbound} / ${data.network_traffic.Outbound}`}
          sub={`${data.network_traffic.Threats} flagged threat packets`}
          tone="neutral"
          icon={<Network size={16} />}
        />
        <Card compact eyebrow="TELEMETRY SPLIT">
          <Donut
            size={96}
            stroke={13}
            centerSub="Frames"
            segments={[
              { label: "Normal", value: normalCount, color: "var(--ok)" },
              { label: "Spoofed", value: spoofCount, color: "var(--danger)" },
            ]}
          />
        </Card>
      </div>

      <Card
        eyebrow={`HISTORICAL SECURITY TREND (${period.toUpperCase()})`}
        title="Attack Frequency Over Time"
        actions={<Activity size={16} style={{ color: "var(--brand-600)" }} aria-hidden="true" />}
      >
        <TrendChart items={data[period]} />
      </Card>

      <div className="ss-grid-2">
        <Card eyebrow="THREAT CATEGORIES" title="ATTACK TYPE DISTRIBUTION">
          <BarList
            items={data.attack_distribution}
            defaultColor="var(--chart-3)"
          />
        </Card>
        <Card eyebrow="RISK TIERS" title="SEVERITY DISTRIBUTION">
          <BarList
            items={data.severity_distribution.map((item) => ({
              ...item,
              color: SEVERITY_COLORS[item.label] ?? "var(--chart-1)",
            }))}
          />
        </Card>
        <Card eyebrow="PER-AIRCRAFT EXPOSURE" title="DRONE-WISE ATTACK STATISTICS">
          <BarList
            items={data.drone_attacks}
            defaultColor="var(--chart-1)"
          />
        </Card>
        <Card eyebrow="FAIL-SAFE ACTIONS" title="RECOVERY ACTION STATISTICS">
          <BarList
            items={data.recovery_actions}
            defaultColor="var(--chart-2)"
          />
        </Card>
      </div>
    </div>
  );
}
