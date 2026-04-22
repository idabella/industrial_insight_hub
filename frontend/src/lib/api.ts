/**
 * Typed API client for the Industrial Insight Hub backend.
 *
 * Usage:
 *   import { api } from "@/lib/api";
 *   const machines = await api.machines.list();
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error");
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Shared types (mirror backend Pydantic models)
// ---------------------------------------------------------------------------

export type MachineStatus = "online" | "alert" | "warning" | "maintenance";

export interface Machine {
  id: string;
  name: string;
  type: string;
  status: MachineStatus;
  last_check: string;
  efficiency: number;
  temp: number;
  vibration: number;
  rpm: number;
  pressure: number;
  serial: string;
  installed: string;
  location: string;
  department: string;
}

export interface Alert {
  id: string;
  machine: string;
  type: string;
  description: string;
  severity: "high" | "medium" | "low";
  status: "active" | "acknowledged" | "resolved";
  current: string;
  threshold: string;
  duration: string;
  time: string;
  full_time: string;
  tags: string[];
  assigned_to?: string;
  notes?: string;
}

export interface Document {
  id: string;
  title: string;
  type: string;
  category: string;
  excerpt: string;
  machines: string[];
  date: string;
  author: string;
}

export interface Insight {
  id: string;
  title: string;
  desc: string;
  time: string;
}

export interface ActivityEvent {
  id: string;
  machine: string;
  desc: string;
  time: string;
  kind: "ok" | "warn" | "danger";
}

export interface VibrationPoint {
  time: string;
  value: number;
}

export interface KpiResponse {
  active_machines: number;
  active_alerts: number;
  efficiency_rate: number;
  insight_count: number;
  machines_in_warning: number;
  machines_in_maintenance: number;
}

export interface VibrationResponse {
  machine_id: string;
  machine_name: string;
  threshold: number;
  data: VibrationPoint[];
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  message: string;
  machine_id?: string;
  history?: ChatTurn[];
}

export interface ChatResponse {
  reply: string;
  sources: string[];
}

// ---------------------------------------------------------------------------
// API methods
// ---------------------------------------------------------------------------

export const api = {
  // ── Health ──────────────────────────────────────────────────────────────
  health: () => request<{ status: string; service: string }>("/api/health"),

  // ── Machines ─────────────────────────────────────────────────────────────
  machines: {
    list: (params?: { status?: string; type?: string }) => {
      const qs = new URLSearchParams(
        Object.entries(params ?? {}).filter(([, v]) => v) as [string, string][]
      ).toString();
      return request<Machine[]>(`/api/machines${qs ? `?${qs}` : ""}`);
    },
    get: (id: string) => request<Machine>(`/api/machines/${id}`),
    create: (data: Omit<Machine, never>) =>
      request<Machine>("/api/machines", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Machine>) =>
      request<Machine>(`/api/machines/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request<void>(`/api/machines/${id}`, { method: "DELETE" }),
  },

  // ── Alerts ───────────────────────────────────────────────────────────────
  alerts: {
    list: (params?: { status?: string; severity?: string; machine?: string }) => {
      const qs = new URLSearchParams(
        Object.entries(params ?? {}).filter(([, v]) => v) as [string, string][]
      ).toString();
      return request<Alert[]>(`/api/alerts${qs ? `?${qs}` : ""}`);
    },
    get: (id: string) => request<Alert>(`/api/alerts/${id}`),
    acknowledge: (id: string) =>
      request<Alert>(`/api/alerts/${id}/acknowledge`, { method: "POST" }),
    resolve: (id: string) =>
      request<Alert>(`/api/alerts/${id}/resolve`, { method: "POST" }),
    addNote: (id: string, note: string) =>
      request<Alert>(`/api/alerts/${id}/note`, {
        method: "POST",
        body: JSON.stringify({ note }),
      }),
  },

  // ── Documents ────────────────────────────────────────────────────────────
  documents: {
    list: (params?: { q?: string; category?: string }) => {
      const qs = new URLSearchParams(
        Object.entries(params ?? {}).filter(([, v]) => v) as [string, string][]
      ).toString();
      return request<Document[]>(`/api/documents${qs ? `?${qs}` : ""}`);
    },
    get: (id: string) => request<Document>(`/api/documents/${id}`),
  },

  // ── Dashboard ────────────────────────────────────────────────────────────
  dashboard: {
    kpis: () => request<KpiResponse>("/api/dashboard/kpis"),
    vibration: (machineId = "m2") =>
      request<VibrationResponse>(`/api/dashboard/vibration?machine_id=${machineId}`),
    insights: () => request<Insight[]>("/api/dashboard/insights"),
    activity: () => request<ActivityEvent[]>("/api/dashboard/activity"),
  },

  // ── AI Chat ──────────────────────────────────────────────────────────────
  chat: {
    send: (body: ChatRequest) =>
      request<ChatResponse>("/api/chat", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
};
