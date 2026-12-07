import { clsx } from "clsx";
import {
  BarChart3,
  BellRing,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  Network,
  Plane,
  Radar,
  Route,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { NAV_GROUPS } from "../../lib/config";
import { springSoft } from "../../lib/motion";
import type { NavSection } from "../../types";
import { Badge, SimBadge } from "../ui/Badge";
import { Logo } from "./Logo";
import "./layout-shell.css";

function navIcon(key: NavSection) {
  const size = 16;
  switch (key) {
    case "dashboard":
      return <LayoutDashboard size={size} />;
    case "tracking":
      return <Radar size={size} />;
    case "drones":
      return <Plane size={size} />;
    case "health":
      return <HeartPulse size={size} />;
    case "ml":
      return <Cpu size={size} />;
    case "deviations":
      return <Route size={size} />;
    case "network":
      return <Network size={size} />;
    case "alerts":
      return <BellRing size={size} />;
    case "simulation":
      return <FlaskConical size={size} />;
    case "recovery":
      return <LifeBuoy size={size} />;
    case "analytics":
      return <BarChart3 size={size} />;
    case "logs":
      return <ScrollText size={size} />;
    case "reports":
      return <FileText size={size} />;
    case "admin":
      return <ShieldCheck size={size} />;
  }
}

export function Sidebar({
  section,
  activeAlertsCount,
  role,
  navOpen,
  onSelect,
  onCloseNav,
}: {
  section: NavSection | "kit";
  activeAlertsCount: number;
  role?: "viewer" | "operator";
  navOpen: boolean;
  onSelect: (s: NavSection) => void;
  onCloseNav: () => void;
}) {
  const navRef = useRef<HTMLElement>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseNav();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navOpen, onCloseNav]);

  return (
    <>
      <AnimatePresence>
        {navOpen && (
          <motion.div
            className="ss-nav-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseNav}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <nav
        ref={navRef}
        aria-label="Primary"
        className={clsx("ss-nav", navOpen && "ss-nav-open")}
      >
        <a
          href="#/dashboard"
          className="ss-brand-link"
          onClick={(e) => {
            e.preventDefault();
            onSelect("dashboard");
            onCloseNav();
          }}
        >
          <Logo size={30} />
          <div>
            <div className="ss-wordmark">SkySentinel</div>
            <div className="ss-eyebrow" style={{ fontSize: 10 }}>
              UAV CYBER COMMAND
            </div>
          </div>
        </a>

        <div className="ss-nav-groups">
          {NAV_GROUPS.map((group) => {
            const isCollapsed = Boolean(collapsed[group.title]);
            return (
              <div key={group.title}>
                <button
                  type="button"
                  className="ss-nav-group-btn"
                  aria-expanded={!isCollapsed}
                  onClick={() =>
                    setCollapsed((prev) => ({
                      ...prev,
                      [group.title]: !prev[group.title],
                    }))
                  }
                >
                  <span className="ss-eyebrow" style={{ color: "var(--muted)" }}>
                    {group.title}
                  </span>
                  {isCollapsed ? (
                    <ChevronRight size={13} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={13} aria-hidden="true" />
                  )}
                </button>

                {!isCollapsed && (
                  <div className="ss-nav-items">
                    {group.items.map((item) => {
                      const active = section === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          className="ss-nav-btn"
                          aria-current={active ? "page" : undefined}
                          onClick={() => {
                            onSelect(item.key);
                            onCloseNav();
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId="ss-nav-pill"
                              className="ss-nav-pill"
                              transition={springSoft}
                              aria-hidden="true"
                            />
                          )}
                          <span className="ss-nav-icon" aria-hidden="true">
                            {navIcon(item.key)}
                          </span>
                          <span className="ss-nav-label">{item.label}</span>
                          {item.key === "alerts" && activeAlertsCount > 0 && (
                            <motion.span
                              key={activeAlertsCount}
                              initial={{ scale: 1.25 }}
                              animate={{ scale: 1 }}
                              transition={{ duration: 0.22 }}
                              className="ss-nav-badge"
                            >
                              {activeAlertsCount}
                            </motion.span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="ss-nav-foot">
          <div className="ss-row-wrap" style={{ gap: 7, fontSize: 12.5, fontWeight: 600 }}>
            <Lock size={13} style={{ color: "var(--ok)" }} aria-hidden="true" />
            <span>AES-256-GCM Telemetry</span>
          </div>
          <div className="ss-row-between">
            <Badge tone={role === "operator" ? "ok" : "neutral"}>
              Role: {role ?? "connecting"}
            </Badge>
            <SimBadge label="SIM" />
          </div>
          <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
            Simulation environment
          </span>
        </div>
      </nav>
    </>
  );
}
