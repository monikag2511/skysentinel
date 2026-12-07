import type { DashboardData, Snapshot } from "../types";

function getDevMockResponse(path: string): unknown | null {
  if (!import.meta.env.DEV) return null;
  if (typeof window === "undefined") return null;
  if (!new URLSearchParams(window.location.search).has("mock")) return null;

  const nowIso = new Date().toISOString();
  if (path === "watch") {
    const mock: Snapshot = {
      role: "operator",
      fleet: [
        {
          id: 0,
          name: "Alpha-Wing",
          code: "DRN-001",
          mode: "Patrol",
          seq: 12,
          trusted: [13.0462, 80.2054],
          gps_status: "Connected",
          comm_status: "Encrypted",
          route: [
            [13.045, 80.204],
            [13.047, 80.207],
            [13.049, 80.209],
          ],
          track: [
            {
              seq: 12,
              time: nowIso,
              expected: [13.0462, 80.2054],
              score: 0.04,
              classification: "Normal",
              deviation_m: 4.2,
              reading: {
                latitude: 13.0462,
                longitude: 80.2054,
                speed: 44.5,
                acceleration: 0.3,
                gyroscope: 0.02,
                signal: 96.4,
              },
            },
          ],
        },
      ],
      history: [],
    };
    return mock;
  }
  if (path === "dashboard") {
    const dash: DashboardData = {
      stats: {
        total_registered: 1,
        active_drones: 1,
        normal_drones: 1,
        spoofed_drones: 0,
        total_cyberattacks: 0,
        critical_alerts: 0,
        active_alerts: 0,
        network_security_status: "Secure",
        gps_security_status: "Secure",
      },
      recent_attacks: [],
      latest_activity: [],
      drone_health: [],
      thresholds: {
        deviation_threshold_m: 150,
        spoof_score_threshold: 0.65,
        speed_threshold_kmh: 95,
        accel_threshold_ms2: 12,
        rate_limit_per_sec: 5,
        low_battery_pct: 25,
      },
    };
    return dash;
  }
  return {};
}

export async function request<T = any>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const mock = getDevMockResponse(path);
  if (mock !== null) return mock as T;

  const response = await fetch("/api/" + path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw Error(body.detail || "Flight service unavailable");
  }
  return response.json();
}
