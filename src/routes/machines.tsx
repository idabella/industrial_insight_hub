import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Wrench,
  Thermometer,
  Activity,
  Zap,
  X,
  MessageSquare,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { machines, type Machine } from "@/lib/mock-data";

export const Route = createFileRoute("/machines")({
  head: () => ({
    meta: [
      { title: "Machines — IKB" },
      { name: "description", content: "Monitor and manage all industrial equipment in real time." },
    ],
  }),
  component: MachinesPage,
});

function MachinesPage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Machine | null>(null);

  const filtered = useMemo(() => {
    return machines.filter((m) => {
      const q = query.toLowerCase();
      const matchQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.type.toLowerCase().includes(q) ||
        m.status.includes(q);
      const matchS = statusFilter === "all" || m.status === statusFilter;
      return matchQ && matchS;
    });
  }, [query, statusFilter]);

  const total = machines.length;
  const online = machines.filter((m) => m.status === "online").length;
  const inAlert = machines.filter((m) => m.status === "alert").length;

  return (
    <AppShell>
      <div className="mx-auto max-w-[1500px] space-y-6 px-6 py-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Machine Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor and manage all industrial equipment
          </p>
        </header>

        {/* Action bar */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search machines by name, type, status…"
              className="h-10 w-full rounded-lg border border-border bg-card pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-lg border border-border bg-card px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Status</option>
              <option value="online">Online</option>
              <option value="alert">Alert</option>
              <option value="warning">Warning</option>
            </select>
            <select className="h-10 rounded-lg border border-border bg-card px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20">
              <option>All Types</option>
              <option>Milling</option>
              <option>Lathe</option>
              <option>Press</option>
              <option>Compressor</option>
            </select>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow hover:opacity-90">
              <Plus className="h-4 w-4" /> Add Machine
            </button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          <SmallStat label="Total Machines" value={total} color="text-foreground" />
          <SmallStat label="Online" value={online} color="text-success" />
          <SmallStat label="In Alert" value={inAlert} color="text-destructive" />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => (
            <MachineCard key={m.id} machine={m} onView={() => setSelected(m)} />
          ))}
        </div>
      </div>

      {/* Drawer */}
      {selected && <MachineDrawer machine={selected} onClose={() => setSelected(null)} />}
    </AppShell>
  );
}

function SmallStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 text-2xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

function MachineCard({ machine, onView }: { machine: Machine; onView: () => void }) {
  const isAlert = machine.status === "alert";
  return (
    <div
      className={`card-hover overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-card)] ${
        isAlert ? "border-destructive/40 border-t-2 border-t-destructive" : "border-border"
      }`}
    >
      <div className="relative flex h-32 items-center justify-center bg-gradient-to-br from-secondary to-card">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Wrench className="h-8 w-8" strokeWidth={1.6} />
        </div>
        <div className="absolute right-3 top-3">
          <StatusBadge status={machine.status} pulse={isAlert} />
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-base font-bold">{machine.name}</h3>
        <p className="text-xs text-muted-foreground">{machine.type}</p>

        <div className="mt-3 grid grid-cols-3 gap-2 border-y border-border py-3 text-center">
          <Reading icon={Thermometer} value={`${machine.temp}°C`} label="Temp" />
          <Reading icon={Activity} value={`${machine.vibration}`} label="Vib mm/s" />
          <Reading icon={Zap} value={`${machine.efficiency}%`} label="Eff" />
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
          Last checked {machine.lastCheck}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={onView}
            className="flex-1 rounded-md border border-primary/40 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/10"
          >
            View Details
          </button>
          <button className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90">
            <MessageSquare className="h-3.5 w-3.5" /> Chat AI
          </button>
        </div>
      </div>
    </div>
  );
}

function Reading({ icon: Icon, value, label }: { icon: React.ElementType; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div className="mt-1 text-sm font-bold">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

function MachineDrawer({ machine, onClose }: { machine: Machine; onClose: () => void }) {
  const [tab, setTab] = useState<"overview" | "sensors" | "history" | "docs" | "ai">("overview");
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative h-full w-full max-w-[480px] overflow-y-auto bg-card shadow-2xl">
        <div className="flex items-start justify-between border-b border-border px-6 py-5">
          <div>
            <h2 className="text-lg font-bold">{machine.name}</h2>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={machine.status} pulse={machine.status === "alert"} />
              <span className="text-xs text-muted-foreground">{machine.type}</span>
            </div>
          </div>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-secondary" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-border px-3 text-sm">
          {([
            ["overview", "Overview"],
            ["sensors", "Sensors"],
            ["history", "Maintenance"],
            ["docs", "Documents"],
            ["ai", "AI Analysis"],
          ] as const).map(([k, l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`relative px-3 py-3 text-xs font-semibold ${
                tab === k ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {l}
              {tab === k && <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-t bg-primary" />}
            </button>
          ))}
        </div>

        <div className="px-6 py-5">
          {tab === "overview" && (
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2 text-sm">
                <Spec label="Type" value={machine.type} />
                <Spec label="Serial" value={machine.serial} />
                <Spec label="Installed" value={machine.installed} />
                <Spec label="Location" value={machine.location} />
                <Spec label="Department" value={machine.department} />
              </div>
              <div className="space-y-3">
                <Gauge label="Temperature" value={machine.temp} max={100} unit="°C" zone={machine.temp > 70 ? "warn" : "ok"} />
                <Gauge label="Vibration" value={machine.vibration} max={6} unit="mm/s" zone={machine.vibration > 3.5 ? "alert" : "ok"} />
                <Gauge label="Efficiency" value={machine.efficiency} max={100} unit="%" zone={machine.efficiency >= 85 ? "ok" : machine.efficiency >= 75 ? "warn" : "alert"} />
              </div>
            </div>
          )}
          {tab === "sensors" && (
            <ul className="space-y-2 text-sm">
              <SensorListRow label="Temperature" value={`${machine.temp}°C`} />
              <SensorListRow label="Vibration" value={`${machine.vibration} mm/s`} />
              <SensorListRow label="RPM" value={`${machine.rpm}`} />
              <SensorListRow label="Pressure" value={`${machine.pressure} bar`} />
            </ul>
          )}
          {tab === "history" && (
            <ol className="relative space-y-5 border-l border-border pl-5">
              {[
                ["2024-04-12", "L. Bernard", "Spindle inspection", "1h 20m", "Resolved"],
                ["2024-02-28", "S. Dupont", "Coolant flush", "45m", "Resolved"],
                ["2024-01-15", "L. Bernard", "Bearing replacement", "2h 30m", "Resolved"],
              ].map((row, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[26px] mt-1.5 h-3 w-3 rounded-full border-2 border-primary bg-card" />
                  <div className="text-xs font-semibold text-muted-foreground">{row[0]}</div>
                  <div className="text-sm font-bold">{row[2]}</div>
                  <div className="text-xs text-muted-foreground">
                    {row[1]} · {row[3]} ·{" "}
                    <span className="font-semibold text-success">{row[4]}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
          {tab === "docs" && (
            <ul className="space-y-2 text-sm">
              {["Spindle FMEA 2023.pdf", "Bearing replacement procedure.pdf", "Calibration log Q1.docx"].map((d) => (
                <li key={d} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                  <span>{d}</span>
                  <button className="text-xs font-semibold text-primary hover:underline">Open</button>
                </li>
              ))}
            </ul>
          )}
          {tab === "ai" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-secondary/30 p-5 text-center">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Overall Health Score
                </div>
                <HealthRing value={72} />
                <div className="mt-2 text-xs text-muted-foreground">
                  Predicted failure probability: <span className="font-bold text-warning">34% in 7 days</span>
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recommended Actions
                </div>
                <ul className="mt-2 space-y-2 text-sm">
                  {[
                    ["High", "Inspect spindle bearings within 24h"],
                    ["Medium", "Verify coolant flow rate"],
                    ["Low", "Update lubrication schedule"],
                  ].map(([p, t]) => (
                    <li key={t} className="flex items-start gap-3 rounded-md border border-border p-3">
                      <span
                        className={`mt-0.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          p === "High"
                            ? "bg-destructive text-destructive-foreground"
                            : p === "Medium"
                            ? "bg-warning text-warning-foreground"
                            : "bg-success text-success-foreground"
                        }`}
                      >
                        {p}
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                Chat with AI about this machine
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="font-medium">{value}</div>
    </div>
  );
}

function SensorListRow({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between rounded-md border border-border px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </li>
  );
}

function Gauge({ label, value, max, unit, zone }: { label: string; value: number; max: number; unit: string; zone: "ok" | "warn" | "alert" }) {
  const pct = Math.min(100, (value / max) * 100);
  const color = zone === "ok" ? "stroke-success" : zone === "warn" ? "stroke-warning" : "stroke-destructive";
  const r = 28;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-3">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} className="stroke-secondary" strokeWidth="6" fill="none" />
        <circle
          cx="36"
          cy="36"
          r={r}
          className={color}
          strokeWidth="6"
          fill="none"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
          strokeLinecap="round"
          transform="rotate(-90 36 36)"
        />
        <text x="36" y="40" textAnchor="middle" className="fill-foreground text-[11px] font-bold">
          {value}
        </text>
      </svg>
      <div>
        <div className="text-xs font-semibold">{label}</div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{unit}</div>
      </div>
    </div>
  );
}

function HealthRing({ value }: { value: number }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  return (
    <svg width="120" height="120" viewBox="0 0 100 100" className="mx-auto mt-2">
      <circle cx="50" cy="50" r={r} className="stroke-secondary" strokeWidth="8" fill="none" />
      <circle
        cx="50"
        cy="50"
        r={r}
        className="stroke-warning"
        strokeWidth="8"
        fill="none"
        strokeDasharray={`${(value / 100) * c} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="54" textAnchor="middle" className="fill-foreground text-[18px] font-bold">
        {value}
      </text>
    </svg>
  );
}
