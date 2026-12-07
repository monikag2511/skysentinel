import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { DashboardData, NavSection, Snapshot } from "../types";
import { request } from "./api";
import { VALID_SECTIONS } from "./config";
import { playCriticalBeep } from "./sound";

function parseHashSection(): NavSection | "kit" {
  if (typeof window === "undefined") return "dashboard";
  const raw = window.location.hash.replace(/^#\/?/, "").trim();
  if (import.meta.env.DEV && raw === "kit") return "kit";
  if (VALID_SECTIONS.has(raw as NavSection)) return raw as NavSection;
  return "dashboard";
}

export function useHashSection() {
  const [section, setSectionState] = useState<NavSection | "kit">(() =>
    parseHashSection(),
  );

  const setSection = useCallback((next: NavSection | "kit") => {
    setSectionState(next);
    const targetHash = `#/${next}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, "", targetHash);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const onHash = () => setSectionState(parseHashSection());
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  return [section, setSection] as const;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function useCountUp(target: number, duration = 900): number {
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(0);

  useEffect(() => {
    if (reduced || !Number.isFinite(target)) {
      prevRef.current = target;
      setDisplay(target);
      return;
    }
    const startVal = prevRef.current;
    const diff = target - startVal;
    if (diff === 0) {
      setDisplay(target);
      return;
    }
    let raf = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + diff * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
        setDisplay(target);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, reduced]);

  return display;
}

export function useDebounce<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

export function useTabVisibility(): void {
  useEffect(() => {
    const sync = () => {
      document.documentElement.dataset.tabHidden = document.hidden
        ? "true"
        : "false";
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
}

export function useTick(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function useFocusTrap(
  active: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const container = containerRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const focusFirst = () => {
      if (!container) return;
      const items = Array.from(
        container.querySelectorAll<HTMLElement>(focusableSelector),
      );
      if (items[0]) items[0].focus();
    };
    const timer = requestAnimationFrame(focusFirst);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !container) return;
      const items = Array.from(
        container.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(timer);
      document.removeEventListener("keydown", onKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [active, containerRef, onClose]);
}

export function useWatchData(
  soundEnabled: boolean,
  pendingRef: RefObject<boolean>,
) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [lastUpdatedAt, setLastUpdatedAt] = useState(0);
  const [refreshCycle, setRefreshCycle] = useState(0);
  const refreshingRef = useRef(false);
  const versionRef = useRef(0);
  const lastCriticalId = useRef(0);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    const ticket = ++versionRef.current;
    try {
      const [watchData, dashData] = await Promise.all([
        request<Snapshot>("watch"),
        request<DashboardData>("dashboard").catch(() => null),
      ]);
      if (ticket === versionRef.current) {
        setSnapshot(watchData);
        if (dashData) {
          setDashboard(dashData);
          const newestCrit = dashData.recent_attacks.find(
            (a) => a.severity === "Critical" && a.status === "Active",
          );
          if (newestCrit && newestCrit.id > lastCriticalId.current) {
            if (lastCriticalId.current !== 0 && soundRef.current) {
              playCriticalBeep();
            }
            lastCriticalId.current = newestCrit.id;
          }
        }
        setError("");
        setLastUpdatedAt(Date.now());
        setRefreshCycle((c) => c + 1);
      }
    } finally {
      refreshingRef.current = false;
    }
  }, []);

  useEffect(() => {
    refresh().catch((e) => setError((e as Error).message));
    const t = setInterval(() => {
      if (!pendingRef.current && !refreshingRef.current) {
        refresh().catch((e) => setError((e as Error).message));
      }
    }, 8000);
    return () => clearInterval(t);
  }, [refresh, pendingRef]);

  return {
    snapshot,
    dashboard,
    error,
    setError,
    lastUpdatedAt,
    refreshCycle,
    refresh,
  };
}

export function usePatrol(
  live: boolean,
  mode: string | undefined,
  id: number,
  run: (action: string, incident?: number, device?: number) => Promise<void>,
) {
  useEffect(() => {
    if (!live || mode !== "Patrol") return;
    const t = setInterval(() => void run("normal", undefined, id), 3500);
    return () => clearInterval(t);
  }, [live, mode, id, run]);
}
