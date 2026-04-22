import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, AlertTriangle, MapPin, BrainCircuit, MessageSquare } from "lucide-react";
import { LineChart, Line, ReferenceLine, ResponsiveContainer, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import { SeverityBadge } from "@/components/StatusBadge";
import { alerts, miniVibration, type AlertItem } from "@/lib/mock-data";

export const Route = createFileRoute("/alerts")({
  head: () => ({
    meta: [
      { title: "Alerts — IKB" },
      { name: "description", content: "Real-time monitoring and alert management for industrial machines." },
    ],
  }),
  component: AlertsPage,
});

const tabs = ["All", "Active", "Acknowledged", "Resolved"] as const;

function AlertsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");

  const filtered =
    tab === "All"
      ? alerts
      : alerts.filter((a) =>
          tab === "Active"
            ? a.status === "active"
            : tab === "Acknowledged"
            ? a.status === "acknowledged"
            : a.status === "resolved"
        );

  return (
    <AppShell>
      <div className="mx-auto max-w-[1500px] space-y-6 px-6 py-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">System Alerts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time monitoring and alert management
          </p>
        </header>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <SummaryCard tone="danger" value={2} label="Active Alerts" />
          <SummaryCard tone="warn" value={2} label="Acknowledged" />
          <SummaryCard tone="ok" value={4} label="Resolved Today" />
          <SummaryCard tone="info" value={24} label="Monitored Machines" />
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-card)] md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1 rounded-lg bg-secondary p-1">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === t
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              className="h-9 rounded-md border border-border bg-card px-2.5 text-xs focus:border-primary focus:outline-none"
            />
            <select className="h-9 rounded-md border border-border bg-card px-3 text-xs focus:border-primary focus:outline-none">
              <option>All severities</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <select className="h-9 rounded-md border border-border bg-card px-3 text-xs focus:border-primary focus:outline-none">
              <option>All machines</option>
              <option>CNC Mill #3</option>
              <option>Compressor #4</option>
            </select>
          </div>
        </div>

        {/* Alert list */}
        <div className="space-y-4">
          {filtered.map((a) => (
            <AlertCard key={a.id} alert={a} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function SummaryCard({ tone, value, label }: { tone: "danger" | "warn" | "ok" | "info"; value: number; label: string }) {
  const tones = {
    danger: "bg-destructive/8 border-destructive/30 text-destructive",
    warn: "bg-warning/15 border-warning/40 text-warning",
    ok: "bg-success/10 border-success/30 text-success",
    info: "bg-info/10 border-info/30 text-info",
  } as const;
  return (
    <div className={`rounded-xl border p-5 shadow-[var(--shadow-card)] ${tones[tone]}`}>
      <div className="flex items-center justify-between">
        <div className="text-3xl font-bold">{value}</div>
        <AlertTriangle className="h-5 w-5 opacity-70" />
      </div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-wider opacity-90">{label}</div>
    </div>
  );
}

function AlertCard({ alert }: { alert: AlertItem }) {
  const [expanded, setExpanded] = useState(false);
  const sevDot =
    alert.severity === "high" ? "bg-destructive" : alert.severity === "medium" ? "bg-warning" : "bg-success";

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-12">
        {/* Left */}
        <div className="lg:col-span-5">
          <div className="flex items-start gap-3">
            <span
              className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${sevDot}/15`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${sevDot} ${alert.status === "active" ? "alert-pulse" : ""}`} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold">{alert.machine}</h3>
              </div>
              <div className="text-xs font-semibold text-muted-foreground">{alert.type}</div>
              <p className="mt-2 text-sm text-foreground/80">{alert.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {alert.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
                  >
                    {t === alert.tags[2] && <MapPin className="h-2.5 w-2.5" />}
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center */}
        <div className="lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-secondary/30 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Current</div>
              <div className="text-lg font-bold text-destructive">{alert.current}</div>
            </div>
            <div className="rounded-lg border border-border bg-secondary/30 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Threshold</div>
              <div className="text-lg font-bold text-muted-foreground">{alert.threshold}</div>
            </div>
          </div>
          <div className="mt-2 text-[11px] font-semibold text-muted-foreground">{alert.duration}</div>
          <div className="mt-2 h-12">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={miniVibration}>
                <YAxis hide domain={[0, 6]} />
                <ReferenceLine y={3.5} stroke="oklch(0.628 0.224 27.5)" strokeDasharray="3 3" />
                <Line type="monotone" dataKey="v" stroke="oklch(0.66 0.13 210)" strokeWidth={1.8} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right */}
        <div className="flex flex-col items-start gap-2 lg:col-span-3 lg:items-end">
          <SeverityBadge severity={alert.severity} />
          <div className="text-right">
            <div className="text-xs font-semibold">{alert.time}</div>
            <div className="text-[10px] text-muted-foreground">{alert.fullTime}</div>
          </div>
          <div className="flex w-full flex-col gap-1.5 lg:items-end">
            <button className="rounded-md border border-warning/50 px-3 py-1.5 text-xs font-semibold text-warning hover:bg-warning/10">
              Acknowledge
            </button>
            <button className="rounded-md border border-success/50 px-3 py-1.5 text-xs font-semibold text-success hover:bg-success/10">
              Resolve
            </button>
            <button className="inline-flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">
              <BrainCircuit className="h-3.5 w-3.5" /> Diagnose with AI
            </button>
          </div>
          <div className="text-[11px] text-muted-foreground">
            Assigned: <span className="font-semibold text-foreground">{alert.assignedTo}</span>
          </div>
        </div>
      </div>

      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-center gap-1 border-t border-border bg-secondary/40 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        {expanded ? "Hide details" : "Show details"}
        <ChevronDown className={`h-3.5 w-3.5 transition ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="grid grid-cols-1 gap-5 border-t border-border bg-secondary/20 p-5 lg:grid-cols-3">
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Incident Timeline
            </h4>
            <ol className="relative space-y-3 border-l border-border pl-4 text-xs">
              {[
                ["11:07", "Anomaly detected"],
                ["11:09", "Threshold exceeded"],
                ["11:13", "Alert opened"],
                ["—", "Awaiting acknowledgement"],
              ].map(([t, e], i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[19px] mt-1 h-2 w-2 rounded-full bg-primary" />
                  <div className="font-semibold">{t}</div>
                  <div className="text-muted-foreground">{e}</div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              AI Diagnosis
            </h4>
            <div className="rounded-lg border border-border bg-card p-3 text-xs">
              <div>
                <span className="font-bold">Root cause:</span> Spindle bearing wear
              </div>
              <div className="mt-1">
                <span className="font-bold">Confidence:</span>{" "}
                <span className="text-primary">87%</span>
              </div>
              <div className="mt-1">
                <span className="font-bold">Recommended:</span> Inspect within 24h
              </div>
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Add Note
            </h4>
            <textarea
              className="h-20 w-full rounded-lg border border-border bg-card p-2 text-xs focus:border-primary focus:outline-none"
              placeholder="Comment for technicians…"
            />
            <button className="mt-2 inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90">
              <MessageSquare className="h-3.5 w-3.5" /> Post note
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
