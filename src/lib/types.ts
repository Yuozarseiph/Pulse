export interface User {
  id: number;
  username: string;
  role: "admin" | "viewer";
}

export interface Device {
  id: number;
  name: string;
  location: string;
  status: "online" | "offline" | "warning" | "error";
  lastSeen: string | null;
  currentTemperature: number | null;
  currentHumidity: number | null;
  createdAt: string;
}

export interface Alert {
  id: number;
  deviceId: number;
  deviceName: string;
  message: string;
  severity: "critical" | "warning" | "info";
  resolved: boolean;
  createdAt: string;
}

export interface TelemetryRecord {
  recorded_at: string;
  temperature: number | string;
  humidity: number | string;
  pressure?: number | string;
}

export interface DashboardStats {
  active: number;
  offline: number;
  open_alerts: number;
  message_rate: number;
}

export interface AlertRule {
  id: number;
  device_id: number;
  device_name: string;
  metric: "temperature" | "humidity" | "pressure" | "offline";
  operator: ">" | "<" | ">=" | "<=" | "=";
  threshold: number;
  severity: "critical" | "warning" | "info";
  cooldown_seconds: number;
  enabled: boolean;
}

export interface ReportSummary {
  device_id: number;
  device_name: string;
  telemetry_count: number;
  avg_temp: number | null;
  max_temp: number | null;
  min_temp: number | null;
  avg_hum: number | null;
  alerts_count: number;
}
