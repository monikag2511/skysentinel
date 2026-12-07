export type SemanticTone =
  | "ok"
  | "info"
  | "warn"
  | "high"
  | "danger"
  | "critical"
  | "neutral";

export type SemanticMeta = {
  tone: SemanticTone;
  label: string;
  pulse?: boolean;
};

export function severityMeta(severity: string): SemanticMeta {
  switch (severity) {
    case "Critical":
      return { tone: "critical", label: "Critical", pulse: true };
    case "High":
      return { tone: "high", label: "High" };
    case "Medium":
      return { tone: "warn", label: "Medium" };
    case "Low":
      return { tone: "ok", label: "Low" };
    default:
      return { tone: "neutral", label: severity || "Info" };
  }
}

export function alertStatusMeta(status: string): SemanticMeta {
  switch (status) {
    case "Active":
      return { tone: "danger", label: "Active", pulse: true };
    case "Acknowledged":
      return { tone: "warn", label: "Acknowledged" };
    case "Resolved":
      return { tone: "ok", label: "Resolved" };
    default:
      return { tone: "neutral", label: status };
  }
}

export function droneSecurityMeta(status: string): SemanticMeta {
  switch (status) {
    case "Normal":
      return { tone: "ok", label: "Normal" };
    case "GPS Spoofed":
      return { tone: "danger", label: "GPS Spoofed", pulse: true };
    case "Network Warning":
      return { tone: "warn", label: "Network Warning" };
    default:
      return { tone: "neutral", label: status };
  }
}

export function droneModeMeta(mode: string): SemanticMeta {
  if (mode === "Patrol") return { tone: "ok", label: mode };
  if (mode === "At base" || mode === "Returned to base") {
    return { tone: "neutral", label: mode };
  }
  if (mode === "Attitude hold") return { tone: "warn", label: mode };
  if (/hold|return/i.test(mode)) return { tone: "info", label: mode };
  return { tone: "neutral", label: mode };
}

export function gpsSecurityMeta(status: string): SemanticMeta {
  if (status === "Under Attack") return { tone: "danger", label: status, pulse: true };
  if (status === "Alert") return { tone: "warn", label: status };
  return { tone: "ok", label: status };
}

export function networkSecurityMeta(status: string): SemanticMeta {
  if (status === "Compromised") return { tone: "danger", label: status, pulse: true };
  if (status === "Warning") return { tone: "warn", label: status };
  return { tone: "ok", label: status };
}
