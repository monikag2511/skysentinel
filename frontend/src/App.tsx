import { MotionConfig, motion } from "motion/react";
import { Suspense, lazy, useCallback, useRef, useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { PageHeader } from "./components/layout/PageHeader";
import { Splash } from "./components/layout/Splash";
import { FlightMap } from "./components/map/FlightMap";
import { Card } from "./components/ui/Card";
import { SkeletonPage } from "./components/ui/Skeleton";
import { ApiProvider } from "./context/ApiContext";
import { SessionProvider } from "./context/SessionContext";
import { ToastProvider, useToast } from "./context/ToastContext";
import { DetectorEvaluation } from "./features/watch/DetectorEvaluation";
import { FleetChips } from "./features/watch/FleetChips";
import { FlightStrip } from "./features/watch/FlightStrip";
import { IncidentLedger } from "./features/watch/IncidentLedger";
import "./features/watch/watch.css";
import { request } from "./lib/api";
import { NAV_ITEMS, OPS_REGION, OPS_STAMP } from "./lib/config";
import {
  useHashSection,
  usePatrol,
  useTabVisibility,
  useWatchData,
} from "./lib/hooks";
import { fadeUp } from "./lib/motion";
import { DashboardOverview } from "./pages/DashboardPage";
import type { EvaluationReport, NavSection } from "./types";

const FleetHealthPage = lazy(() =>
  import("./pages/FleetHealthPage").then((m) => ({ default: m.FleetHealthPage })),
);
const DroneManagementPage = lazy(() =>
  import("./pages/DroneManagementPage").then((m) => ({
    default: m.DroneManagementPage,
  })),
);
const LiveTrackingPage = lazy(() =>
  import("./pages/LiveTrackingPage").then((m) => ({
    default: m.LiveTrackingPage,
  })),
);
const MlAnalysisPage = lazy(() =>
  import("./pages/MlAnalysisPage").then((m) => ({ default: m.MlAnalysisPage })),
);
const NetworkSecurityPage = lazy(() =>
  import("./pages/NetworkSecurityPage").then((m) => ({
    default: m.NetworkSecurityPage,
  })),
);
const SimulationPage = lazy(() =>
  import("./pages/SimulationPage").then((m) => ({ default: m.SimulationPage })),
);
const RecoveryPage = lazy(() =>
  import("./pages/RecoveryPage").then((m) => ({ default: m.RecoveryPage })),
);
const AlertsPage = lazy(() =>
  import("./pages/AlertsPage").then((m) => ({ default: m.AlertsPage })),
);
const AnalyticsPage = lazy(() =>
  import("./pages/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage })),
);
const LogsPage = lazy(() =>
  import("./pages/LogsPage").then((m) => ({ default: m.LogsPage })),
);
const ReportsPage = lazy(() =>
  import("./pages/ReportsPage").then((m) => ({ default: m.ReportsPage })),
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const DeviationsPage = lazy(() =>
  import("./pages/DeviationsPage").then((m) => ({ default: m.DeviationsPage })),
);
const KitPreview = import.meta.env.DEV
  ? lazy(() => import("./components/ui/KitPreview"))
  : null;

const PAGE_DESCRIPTIONS: Record<NavSection, string> = {
  dashboard: "Fleet telemetry, cryptographic integrity, and GPS spoofing surveillance.",
  tracking: "Multi-aircraft trajectory comparison against planned flight corridors.",
  drones: "Provision, inspect, edit, and decommission registered fleet airframes.",
  ml: "Random Forest spoofing classifier metrics, confusion matrix, and sensor attribution.",
  deviations: "Great-circle route offsets and sudden coordinate jump detections.",
  network: "AES-256-GCM cipher telemetry, node whitelist, and packet stream inspection.",
  simulation: "Controlled cyber range executing simulated end-to-end threat scenarios.",
  recovery: "Autonomous fail-safe recommendations and operator command overrides.",
  alerts: "Auto-refreshing security alert queue with severity triage and resolution.",
  health: "Fleet-wide battery, signal, sensor, and security readiness matrix.",
  analytics: "Historical attack trends, severity breakdown, and recovery distribution.",
  logs: "Searchable event audit stream and paginated database incident archive.",
  reports: "Executive PDF and CSV compliance reporting compiled from live telemetry.",
  admin: "Role authentication, ML/network detection thresholds, and system audit trail.",
};

function SkySentinelConsole() {
  useTabVisibility();
  const { pushToast } = useToast();
  const [section, setSection] = useHashSection();
  const [navOpen, setNavOpen] = useState(false);
  const [id, select] = useState(0);
  const [scenario, choose] = useState("normal");
  const [busy, working] = useState(false);
  const [live, play] = useState(false);
  const [filter, setFilter] = useState("All aircraft");
  const [notice, tell] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [evaluation, report] = useState<EvaluationReport | null>(null);
  const pendingRef = useRef(false);

  const {
    snapshot,
    dashboard,
    error,
    setError,
    lastUpdatedAt,
    refreshCycle,
    refresh,
  } = useWatchData(soundEnabled, pendingRef);

  const run = useCallback(
    async (action: string, incident?: number, device = id) => {
      if (pendingRef.current) return;
      pendingRef.current = true;
      working(true);
      tell("");
      try {
        await request(`drones/${device}/commands`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-Sky-Command": "1" },
          body: JSON.stringify({ action, incident }),
        });
        await refresh();
        tell("Flight record updated.");
        if (action !== "normal") {
          pushToast("Flight record updated.", "success");
        }
      } catch (e) {
        const msg = (e as Error).message;
        setError(msg);
        pushToast(msg, "error");
        play(false);
      } finally {
        pendingRef.current = false;
        working(false);
      }
    },
    [id, refresh, setError, pushToast],
  );

  const d =
    snapshot?.fleet.find((aircraft) => aircraft.id === id) ||
    snapshot?.fleet[0];

  usePatrol(live, d?.mode, id, run);

  const events =
    snapshot?.history.filter(
      (e) => filter === "All aircraft" || e.drone === id,
    ) || [];

  const activeAlertsCount =
    dashboard?.stats.active_alerts ??
    snapshot?.history.filter((e) => e.status === "Open").length ??
    0;

  const navLabel =
    section === "kit"
      ? "UI Kit"
      : NAV_ITEMS.find((i) => i.key === section)?.label ?? "Security Dashboard";

  return (
    <SessionProvider
      value={{
        role: snapshot?.role ?? "viewer",
        soundEnabled,
        onToggleSound: () => setSoundEnabled((s) => !s),
      }}
    >
      <ApiProvider value={{ requestApi: request, refresh }}>
        <AppShell
          section={section}
          navOpen={navOpen}
          onToggleNav={() => setNavOpen((o) => !o)}
          onCloseNav={() => setNavOpen(false)}
          onSelectSection={(s) => setSection(s)}
          activeAlertsCount={activeAlertsCount}
          role={snapshot?.role}
          dashboard={dashboard}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          refreshCycle={refreshCycle}
          error={error}
          onRetry={() => refresh().catch((e) => setError((e as Error).message))}
        >
          {section === "kit" && KitPreview ? (
            <Suspense fallback={<SkeletonPage kpis={3} />}>
              <KitPreview />
            </Suspense>
          ) : snapshot && d ? (
            <motion.div
              key={section}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="ss-stack"
            >
              {section === "dashboard" ? (
                <PageHeader
                  eyebrow={`GROUND CONTROL / ${OPS_REGION.toUpperCase()}`}
                  title="Flight watch."
                  accentDot
                  description={PAGE_DESCRIPTIONS.dashboard}
                  lastUpdatedAt={lastUpdatedAt}
                  actions={
                    <span
                      className="ss-mono"
                      style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}
                    >
                      {snapshot.fleet.length} aircraft on station
                    </span>
                  }
                />
              ) : (
                <PageHeader
                  eyebrow="SKYSENTINEL CONSOLE"
                  title={navLabel}
                  description={
                    PAGE_DESCRIPTIONS[section as NavSection] ?? undefined
                  }
                  lastUpdatedAt={lastUpdatedAt}
                />
              )}

              <Suspense
                fallback={
                  <SkeletonPage
                    kpis={4}
                    srText={`Loading ${navLabel}…`}
                  />
                }
              >
                {section === "health" ? (
                  <FleetHealthPage
                    dashboard={dashboard}
                    requestApi={request}
                    onSelectDrone={(droneId) => {
                      select(droneId);
                      setSection("tracking");
                    }}
                  />
                ) : section === "drones" ? (
                  <DroneManagementPage
                    role={snapshot.role}
                    requestApi={request}
                    onChanged={refresh}
                    onSelectMap={(droneId) => {
                      select(droneId);
                      setSection("tracking");
                    }}
                  />
                ) : section === "tracking" ? (
                  <LiveTrackingPage
                    fleet={snapshot.fleet}
                    selected={d}
                    onSelect={(droneId) => select(droneId)}
                  />
                ) : section === "ml" ? (
                  <MlAnalysisPage fleet={snapshot.fleet} requestApi={request} />
                ) : section === "network" ? (
                  <NetworkSecurityPage
                    role={snapshot.role}
                    requestApi={request}
                    onChanged={refresh}
                  />
                ) : section === "simulation" ? (
                  <SimulationPage
                    fleet={snapshot.fleet}
                    role={snapshot.role}
                    requestApi={request}
                    onChanged={refresh}
                    onNavigateRecovery={() => setSection("recovery")}
                  />
                ) : section === "recovery" ? (
                  <RecoveryPage
                    fleet={snapshot.fleet}
                    role={snapshot.role}
                    requestApi={request}
                    onChanged={refresh}
                  />
                ) : section === "alerts" ? (
                  <AlertsPage
                    role={snapshot.role}
                    soundEnabled={soundEnabled}
                    onToggleSound={() => setSoundEnabled((s) => !s)}
                    requestApi={request}
                    onChanged={refresh}
                  />
                ) : section === "analytics" ? (
                  <AnalyticsPage fleet={snapshot.fleet} requestApi={request} />
                ) : section === "logs" ? (
                  <LogsPage fleet={snapshot.fleet} requestApi={request} />
                ) : section === "reports" ? (
                  <ReportsPage requestApi={request} />
                ) : section === "admin" ? (
                  <AdminPage
                    role={snapshot.role}
                    requestApi={request}
                    onChanged={refresh}
                    onNavigate={(s) => setSection(s)}
                  />
                ) : section === "deviations" ? (
                  <DeviationsPage
                    fleet={snapshot.fleet}
                    requestApi={request}
                    onFocusMap={(droneId) => {
                      select(droneId);
                      setSection("tracking");
                    }}
                  />
                ) : (
                  <div className="ss-stack">
                    <DashboardOverview
                      dashboard={dashboard}
                      onNavigate={(s) => setSection(s)}
                    />

                    <FleetChips
                      fleet={snapshot.fleet}
                      selectedId={d.id}
                      live={live}
                      onSelect={(nextId) => {
                        select(nextId);
                        play(false);
                        tell("");
                      }}
                    />

                    <div className="ss-workspace">
                      <Card
                        eyebrow="TRAJECTORY"
                        title="Flight chart"
                        actions={
                          <span
                            className="ss-mono"
                            style={{
                              fontSize: 12,
                              color: "var(--muted)",
                              padding: "4px 10px",
                              borderRadius: "var(--r-pill)",
                              background: "var(--surface-sunken)",
                            }}
                          >
                            {OPS_STAMP}
                          </span>
                        }
                      >
                        <FlightMap selected={d} fleet={snapshot.fleet} minHeight={390} />
                        <div className="ss-legend">
                          <span className="ss-legend-item">
                            <span className="ss-swatch-dash" aria-hidden="true" />
                            Expected route
                          </span>
                          <span className="ss-legend-item">
                            <span className="ss-swatch-line" aria-hidden="true" />
                            Reported GPS
                          </span>
                          <span className="ss-legend-item">
                            <span className="ss-swatch-plane" aria-hidden="true" />
                            Trusted fix
                          </span>
                        </div>
                      </Card>

                      <FlightStrip
                        drone={d}
                        role={snapshot.role}
                        scenario={scenario}
                        busy={busy}
                        live={live}
                        notice={notice}
                        onChangeScenario={choose}
                        onRunScenario={() => {
                          play(false);
                          void run(scenario);
                        }}
                        onTogglePatrol={() => play((v) => !v)}
                        onBaseAction={() => {
                          play(false);
                          void run(d.mode === "At base" ? "resume" : "home");
                        }}
                      />
                    </div>

                    <IncidentLedger
                      events={events}
                      fleet={snapshot.fleet}
                      filter={filter}
                      role={snapshot.role}
                      busy={busy}
                      onChangeFilter={setFilter}
                      onAck={(incId, droneId) => void run("ack", incId, droneId)}
                    />

                    <DetectorEvaluation
                      evaluation={evaluation}
                      onToggle={async () => {
                        try {
                          report(
                            evaluation ? null : await request("evaluation"),
                          );
                        } catch (e) {
                          setError((e as Error).message);
                        }
                      }}
                    />
                  </div>
                )}
              </Suspense>
            </motion.div>
          ) : (
            !error && <Splash />
          )}
        </AppShell>
      </ApiProvider>
    </SessionProvider>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <SkySentinelConsole />
      </ToastProvider>
    </MotionConfig>
  );
}
