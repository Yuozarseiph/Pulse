import type {
  Device,
  DashboardStats,
  TelemetryRecord,
  Alert,
  AlertRule,
  ReportSummary,
  User,
} from "./types";

const BASE = import.meta.env.VITE_API_BASE ?? "/api";

interface DeviceRaw {
  id: number;
  name: string;
  location: string | null;
  status: "online" | "offline" | "warning" | "error";
  last_seen: string | null;
  current_temperature: string | number | null;
  current_humidity: string | number | null;
  created_at: string;
}
interface AlertRaw {
  id: number;
  device_id: number;
  device_name: string;
  message: string;
  severity: "critical" | "warning" | "info";
  resolved: number | boolean;
  created_at: string;
}
interface RuleRaw {
  id: number;
  device_id: number;
  device_name: string;
  metric: "temperature" | "humidity" | "pressure" | "offline";
  operator: ">" | "<" | ">=" | "<=" | "=";
  threshold: string | number;
  severity: "critical" | "warning" | "info";
  cooldown_seconds: number;
  enabled: number | boolean;
}
interface ReportRaw {
  device_id: number;
  device_name: string;
  telemetry_count: number;
  avg_temp: string | number | null;
  max_temp: string | number | null;
  min_temp: string | number | null;
  avg_hum: string | number | null;
  alerts_count: number;
}

function mapDevice(d: DeviceRaw): Device {
  return {
    id: d.id,
    name: d.name,
    location: d.location ?? "",
    status: d.status,
    lastSeen: d.last_seen,
    currentTemperature:
      d.current_temperature !== null ? Number(d.current_temperature) : null,
    currentHumidity:
      d.current_humidity !== null ? Number(d.current_humidity) : null,
    createdAt: d.created_at,
  };
}
function mapAlert(a: AlertRaw): Alert {
  return {
    id: a.id,
    deviceId: a.device_id,
    deviceName: a.device_name,
    message: a.message,
    severity: a.severity,
    resolved: a.resolved == 1 || a.resolved === true,
    createdAt: a.created_at,
  };
}
function mapRule(r: RuleRaw): AlertRule {
  return {
    id: r.id,
    device_id: r.device_id,
    device_name: r.device_name,
    metric: r.metric,
    operator: r.operator,
    threshold: Number(r.threshold),
    severity: r.severity,
    cooldown_seconds: r.cooldown_seconds,
    enabled: r.enabled == 1 || r.enabled === true,
  };
}
function mapReport(r: ReportRaw): ReportSummary {
  return {
    device_id: r.device_id,
    device_name: r.device_name,
    telemetry_count: r.telemetry_count,
    avg_temp: r.avg_temp !== null ? Number(r.avg_temp) : null,
    max_temp: r.max_temp !== null ? Number(r.max_temp) : null,
    min_temp: r.min_temp !== null ? Number(r.min_temp) : null,
    avg_hum: r.avg_hum !== null ? Number(r.avg_hum) : null,
    alerts_count: r.alerts_count,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    credentials: "include", // برای ارسال کوکی سشن
    ...init,
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const j = await res.json();
      if (j?.error) msg = j.error;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  auth: {
    me: async (): Promise<User> => request<User>("/auth.php"),
    login: async (u: string, p: string): Promise<User> =>
      request<User>("/auth.php?action=login", {
        method: "POST",
        body: JSON.stringify({ username: u, password: p }),
      }),
    logout: async (): Promise<void> => {
      await request("/auth.php?action=logout", { method: "POST" });
    },
  },
  devices: {
    list: async (): Promise<Device[]> =>
      (await request<DeviceRaw[]>("/devices.php")).map(mapDevice),
    create: async (p: {
      name: string;
      location?: string;
      status?: Device["status"];
    }): Promise<Device> =>
      mapDevice(
        await request<DeviceRaw>("/devices.php", {
          method: "POST",
          body: JSON.stringify(p),
        }),
      ),
    update: async (
      id: number,
      p: Partial<Pick<Device, "name" | "location" | "status">>,
    ): Promise<Device> =>
      mapDevice(
        await request<DeviceRaw>(`/devices.php?id=${id}`, {
          method: "PUT",
          body: JSON.stringify(p),
        }),
      ),
    remove: async (id: number): Promise<void> => {
      await request(`/devices.php?id=${id}`, { method: "DELETE" });
    },
  },
  stats: async (): Promise<DashboardStats> =>
    request<DashboardStats>("/stats.php"),
  telemetry: {
    list: async (
      deviceId?: number,
      limit?: number,
    ): Promise<TelemetryRecord[]> => {
      const params = new URLSearchParams();
      if (deviceId !== undefined) params.append("device_id", String(deviceId));
      if (limit !== undefined) params.append("limit", String(limit));
      return request<TelemetryRecord[]>(
        `/telemetry.php${params.toString() ? "?" + params.toString() : ""}`,
      );
    },
  },
  alerts: {
    list: async (resolved?: boolean): Promise<Alert[]> => {
      const q =
        resolved !== undefined ? `?resolved=${resolved ? "1" : "0"}` : "";
      return (await request<AlertRaw[]>(`/alerts.php${q}`)).map(mapAlert);
    },
    resolve: async (id: number): Promise<void> => {
      await request(`/alerts.php?id=${id}`, { method: "PUT" });
    },
  },
  rules: {
    list: async (): Promise<AlertRule[]> =>
      (await request<RuleRaw[]>("/rules.php")).map(mapRule),
    create: async (
      rule: Omit<AlertRule, "id" | "device_name">,
    ): Promise<void> => {
      await request("/rules.php", {
        method: "POST",
        body: JSON.stringify(rule),
      });
    },
    update: async (
      id: number,
      rule: Omit<AlertRule, "id" | "device_name">,
    ): Promise<void> => {
      await request(`/rules.php?id=${id}`, {
        method: "PUT",
        body: JSON.stringify(rule),
      });
    },
    remove: async (id: number): Promise<void> => {
      await request(`/rules.php?id=${id}`, { method: "DELETE" });
    },
  },
  reports: {
    get: async (
      from: string,
      to: string,
      deviceId?: number,
    ): Promise<ReportSummary[]> => {
      const params = new URLSearchParams({ from, to });
      if (deviceId) params.append("device_id", String(deviceId));
      return (
        await request<ReportRaw[]>(`/reports.php?${params.toString()}`)
      ).map(mapReport);
    },
  },
};
