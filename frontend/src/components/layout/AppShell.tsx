import type { ReactNode } from "react";
import type { DashboardData, NavSection } from "../../types";
import { Button } from "../ui/Button";
import { ToastRegion } from "../ui/Toast";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell({
  section,
  navOpen,
  onToggleNav,
  onCloseNav,
  onSelectSection,
  activeAlertsCount,
  role,
  dashboard,
  soundEnabled,
  onToggleSound,
  refreshCycle,
  error,
  onRetry,
  children,
}: {
  section: NavSection | "kit";
  navOpen: boolean;
  onToggleNav: () => void;
  onCloseNav: () => void;
  onSelectSection: (s: NavSection) => void;
  activeAlertsCount: number;
  role?: "viewer" | "operator";
  dashboard: DashboardData | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  refreshCycle: number;
  error: string;
  onRetry: () => void;
  children: ReactNode;
}) {
  return (
    <div className="ss-shell">
      <a href="#main" className="ss-skip-link">
        Skip to content
      </a>

      <Sidebar
        section={section}
        activeAlertsCount={activeAlertsCount}
        role={role}
        navOpen={navOpen}
        onSelect={onSelectSection}
        onCloseNav={onCloseNav}
      />

      <div className="ss-content-col">
        <Topbar
          section={section}
          dashboard={dashboard}
          soundEnabled={soundEnabled}
          refreshCycle={refreshCycle}
          onToggleNav={onToggleNav}
          onToggleSound={onToggleSound}
        />

        <main id="main" className="ss-main">
          {error && (
            <div role="alert" className="ss-error-banner error">
              <span>{error}</span>
              <Button size="sm" variant="danger" onClick={onRetry}>
                Retry
              </Button>
            </div>
          )}
          {children}
        </main>
      </div>

      <ToastRegion />
    </div>
  );
}
