import type { NavSection, Reading } from "../types";

export const OPS_REGION = "Chennai";
export const OPS_STAMP = "13° N · 80° E";

export type NavItemDef = {
  key: NavSection;
  label: string;
  shortLabel?: string;
};

export type NavGroupDef = {
  title: string;
  items: NavItemDef[];
};

export const NAV_GROUPS: NavGroupDef[] = [
  {
    title: "Operations",
    items: [
      { key: "dashboard", label: "Security Dashboard" },
      { key: "tracking", label: "Live GPS Tracking" },
      { key: "drones", label: "Drone Management" },
      { key: "health", label: "Multi-Drone Health" },
    ],
  },
  {
    title: "Threat Intelligence",
    items: [
      { key: "ml", label: "ML & Spoofing Analysis" },
      { key: "deviations", label: "Flight Deviations" },
      { key: "network", label: "Network & Comms" },
      { key: "alerts", label: "Security Alerts" },
    ],
  },
  {
    title: "Response",
    items: [
      { key: "simulation", label: "Attack Simulation" },
      { key: "recovery", label: "Autonomous Recovery" },
    ],
  },
  {
    title: "Insights & Admin",
    items: [
      { key: "analytics", label: "Security Analytics" },
      { key: "logs", label: "Security Logs" },
      { key: "reports", label: "Report Generation" },
      { key: "admin", label: "Admin Management" },
    ],
  },
];

export const NAV_ITEMS: NavItemDef[] = NAV_GROUPS.flatMap((g) => g.items);

export const VALID_SECTIONS = new Set<NavSection>(NAV_ITEMS.map((i) => i.key));

export const INSTRUMENTS: [keyof Reading, string, string][] = [
  ["speed", "Speed", "km/h"],
  ["signal", "GPS signal", "%"],
  ["acceleration", "Acceleration", "m/s²"],
  ["gyroscope", "Gyroscope", "rad/s"],
  ["latitude", "Latitude", "° N"],
  ["longitude", "Longitude", "° E"],
];

export const SCENARIOS: [string, string][] = [
  ["normal", "Normal flight"],
  ["gps", "GPS deviation"],
  ["unknown", "Unknown sender"],
  ["duplicate", "Duplicate sequence"],
  ["integrity", "Integrity failure"],
  ["rate", "Traffic burst"],
];
