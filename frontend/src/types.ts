export type Point = [number, number];

export type Reading = {
  latitude: number;
  longitude: number;
  speed: number;
  acceleration: number;
  gyroscope: number;
  signal: number;
};

export type Sample = {
  seq: number;
  time: string;
  reading: Reading;
  expected: Point;
  score: number;
  altitude?: number;
  battery?: number;
  classification?: string;
  confidence?: number;
  severity?: string;
  reason?: string;
  deviation_m?: number;
  simulated?: boolean;
};

export type Drone = {
  id: number;
  name: string;
  mode: string;
  trusted: Point;
  seq: number;
  code?: string;
  model_type?: string;
  battery?: number;
  altitude?: number;
  gps_status?: string;
  comm_status?: string;
  sensor_status?: string;
  is_active?: boolean;
  base_lat?: number;
  base_lon?: number;
  route_config?: Point[] | null;
  created_at?: string;
  route: Point[];
  track: Sample[];
};

export type EventRow = {
  id: number;
  drone: number;
  drone_name?: string;
  time: string;
  kind: string;
  severity: string;
  detail: string;
  status: string;
  score: number | null;
  incident: number | null;
  category?: string;
  simulated?: boolean;
};

export type AlertRow = {
  id: number;
  alert_code: string;
  drone_id: number | null;
  drone_name?: string;
  drone_code?: string;
  attack_type: string;
  severity: string;
  confidence: number | null;
  created_at: string;
  description: string;
  status: string;
  simulated: boolean;
  source_event_id: number | null;
  details?: Record<string, unknown> | null;
};

export type DroneHealth = {
  id: number;
  code: string;
  name: string;
  model_type: string;
  mode: string;
  is_active: boolean;
  battery: number;
  altitude: number;
  speed: number;
  signal: number;
  latitude: number;
  longitude: number;
  gps_status: string;
  comm_status: string;
  sensor_status: string;
  flight_status: string;
  security_status: string;
  warnings: string[];
  last_seen: string;
};

export type Thresholds = {
  deviation_threshold_m: number;
  spoof_score_threshold: number;
  speed_threshold_kmh: number;
  accel_threshold_ms2: number;
  rate_limit_per_sec: number;
  low_battery_pct: number;
};

export type DashboardData = {
  stats: {
    total_registered: number;
    active_drones: number;
    normal_drones: number;
    spoofed_drones: number;
    total_cyberattacks: number;
    critical_alerts: number;
    active_alerts: number;
    network_security_status: string;
    gps_security_status: string;
  };
  recent_attacks: AlertRow[];
  latest_activity: EventRow[];
  drone_health: DroneHealth[];
  thresholds: Thresholds | Record<string, number>;
};

export type Snapshot = {
  fleet: Drone[];
  history: EventRow[];
  role: "viewer" | "operator";
};

export type NavSection =
  | "dashboard"
  | "tracking"
  | "drones"
  | "ml"
  | "deviations"
  | "network"
  | "simulation"
  | "recovery"
  | "alerts"
  | "health"
  | "analytics"
  | "logs"
  | "reports"
  | "admin";

export type EvaluationReport = {
  train: number;
  test: number;
  seed?: number;
  accuracy?: number;
  confusion_matrix?: number[][];
  importance?: Record<string, number>;
  metrics: Record<
    string,
    { precision: number; recall: number; "f1-score": number }
  >;
};

export type MlPrediction = {
  id: number;
  seq: number;
  time: string;
  drone_name: string;
  classification: string;
  confidence: number;
  score: number;
  severity: string;
  deviation_m: number;
  reason: string;
  reading: Reading;
};

export type MlAnalysisResponse = {
  evaluation: EvaluationReport & {
    accuracy: number;
    seed: number;
    confusion_matrix: number[][];
    importance: Record<string, number>;
  };
  live_counts: {
    normal: number;
    spoofed: number;
    total: number;
  };
  predictions: MlPrediction[];
};

export type DeviationItem = {
  id: number;
  time: string;
  drone_id: number;
  drone_name: string;
  simulated: boolean;
  expected_lat: number;
  expected_lon: number;
  detected_lat: number;
  detected_lon: number;
  distance_m: number;
  threshold_m: number;
  jump_m: number;
  severity: string;
  reason: string;
};

export type NetworkDevice = {
  id: number;
  device_uid: string;
  name: string;
  ip_address: string;
  mac_address: string;
  status: "Trusted" | "Blocked" | string;
};

export type NetworkPacket = {
  id: number;
  time: string;
  direction: string;
  src_addr: string;
  dst_addr: string;
  device_uid: string;
  packet_size: number;
  protocol: string;
  auth_status: string;
  detail: string;
  simulated: boolean;
  threat_type: string | null;
};

export type NetworkOverviewResponse = {
  summary: {
    encrypted_pct: number;
    total_packets: number;
    auth_integrity_pct: number;
    trusted_count: number;
    blocked_count: number;
    threat_counts: {
      packet_injection: number;
      mitm_suspected: number;
      replay_attack: number;
      unauthorized: number;
    };
  };
  devices: NetworkDevice[];
  packets: NetworkPacket[];
};

export type SimulationResult = {
  attack_type: string;
  steps: string[];
};

export type RecoveryItem = {
  id: number;
  created_at: string;
  drone_id: number;
  drone_name: string;
  drone_code: string;
  simulated: boolean;
  recommended_action: string;
  recommendation_reason: string;
  selected_action: string | null;
  status: string;
  detail: string;
};

export type RecoveryActionResponse = {
  action: string;
  status: string;
  mode: string;
};

export type AlertsResponse = {
  items: AlertRow[];
  attack_types: string[];
};

export type DroneReportResponse = {
  drone: {
    id: number;
    code: string;
    name: string;
    model_type?: string;
  };
  alerts: AlertRow[];
  events: EventRow[];
  telemetry?: Sample[];
};

export type Bucket = {
  label: string;
  count: number;
};

export type AnalyticsResponse = {
  gps_vs_normal: {
    Normal: number;
    "GPS Spoofed": number;
  };
  network_traffic: {
    Inbound: number;
    Outbound: number;
    Threats: number;
  };
  daily: Bucket[];
  weekly: Bucket[];
  monthly: Bucket[];
  attack_distribution: Bucket[];
  severity_distribution: Bucket[];
  drone_attacks: Bucket[];
  recovery_actions: Bucket[];
};

export type LogsResponse = {
  items: EventRow[];
  kinds: string[];
  categories: string[];
};

export type ReportsSummaryResponse = {
  overview: {
    total_drones: number;
    active_drones: number;
    spoofed_drones: number;
  };
  gps_detection: {
    normal_count: number;
    spoofed_count: number;
    deviation_count: number;
  };
  network: {
    threat_packets: number;
    total_packets: number;
    blocked_devices: number;
  };
  ml_performance: {
    accuracy: number;
    f1: number;
  };
  attack_stats: Record<string, number>;
  alerts: AlertRow[];
  recoveries: RecoveryItem[];
};

export type AuditLogItem = {
  id: number;
  time: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
};

export type ArchiveResult = {
  items: (EventRow & { aircraft: string })[];
  next: number | null;
};
