import { Menu, Volume2, VolumeX } from "lucide-react";
import { motion } from "motion/react";
import { NAV_ITEMS } from "../../lib/config";
import { useTick } from "../../lib/hooks";
import { gpsSecurityMeta, networkSecurityMeta } from "../../lib/semantics";
import type { DashboardData, NavSection } from "../../types";
import { Badge, SimBadge } from "../ui/Badge";
import { Button } from "../ui/Button";
import "./layout-shell.css";

export function Topbar({
  section,
  dashboard,
  soundEnabled,
  refreshCycle,
  onToggleNav,
  onToggleSound,
}: {
  section: NavSection | "kit";
  dashboard: DashboardData | null;
  soundEnabled: boolean;
  refreshCycle: number;
  onToggleNav: () => void;
  onToggleSound: () => void;
}) {
  const nowMs = useTick(1000);
  const utcClock = new Date(nowMs).toLocaleTimeString("en-GB", {
    timeZone: "UTC",
  });
  const currentLabel =
    section === "kit"
      ? "UI Kit"
      : NAV_ITEMS.find((i) => i.key === section)?.label ?? "Security Dashboard";

  const gpsMeta = dashboard
    ? gpsSecurityMeta(dashboard.stats.gps_security_status)
    : null;
  const netMeta = dashboard
    ? networkSecurityMeta(dashboard.stats.network_security_status)
    : null;

  return (
    <header className="ss-topbar">
      <div className="ss-row-wrap" style={{ minWidth: 0 }}>
        <Button
          variant="secondary"
          size="sm"
          className="ss-menu-btn"
          aria-label="Toggle navigation"
          onClick={onToggleNav}
          icon={<Menu size={16} />}
        >
          Menu
        </Button>
        <div className="ss-breadcrumb">
          <span>SkySentinel</span> / <strong>{currentLabel}</strong>
        </div>
      </div>

      <div className="ss-row-wrap">
        {gpsMeta && (
          <span className="ss-topbar-hide-sm">
            <Badge tone={gpsMeta.tone} pulse={gpsMeta.pulse}>
              GPS: {gpsMeta.label}
            </Badge>
          </span>
        )}
        {netMeta && (
          <span className="ss-topbar-hide-sm">
            <Badge tone={netMeta.tone} pulse={netMeta.pulse}>
              NET: {netMeta.label}
            </Badge>
          </span>
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={onToggleSound}
          title="Toggle critical alert audio"
          icon={soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        >
          {soundEnabled ? "Alerts" : "Muted"}
        </Button>

        <span
          className="ss-mono ss-topbar-hide-sm"
          style={{ fontSize: 12, color: "var(--muted)" }}
        >
          UTC {utcClock}
        </span>

        <span
          className="ss-row-wrap ss-topbar-hide-sm"
          style={{ gap: 5, fontSize: 12, fontWeight: 600, color: "var(--ok-ink)" }}
        >
          <span className="ss-live-dot" aria-hidden="true" />
          Live
        </span>

        <span className="ss-topbar-hide-sm">
          <SimBadge label="Simulation" />
        </span>
      </div>

      <motion.div
        key={refreshCycle}
        className="ss-topbar-progress"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 8, ease: "linear" }}
        aria-hidden="true"
      />
    </header>
  );
}
