import { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutGrid,
  MessageSquare,
  Settings2,
  Database,
  AlertTriangle,
  Settings,
  Search,
  Bell,
  BrainCircuit,
} from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutGrid },
  { to: "/chat", label: "Chat Assistant", icon: MessageSquare },
  { to: "/machines", label: "Machines", icon: Settings2 },
  { to: "/knowledge-base", label: "Knowledge Base", icon: Database },
  { to: "/alerts", label: "Alerts", icon: AlertTriangle },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { location } = useRouterState();
  const path = location.pathname;

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 ring-1 ring-primary/40">
            <BrainCircuit className="h-5 w-5 text-primary" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <div className="text-base font-bold tracking-tight">IKB</div>
            <div className="text-[11px] text-sidebar-muted">Knowledge Brain</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map((item) => {
            const active =
              item.to === "/"
                ? path === "/"
                : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-sidebar-active text-sidebar-active-foreground"
                    : "text-sidebar-muted hover:bg-sidebar-active/60 hover:text-sidebar-foreground"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-primary" />
                )}
                <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-5 py-4 text-[11px] text-sidebar-muted border-t border-sidebar-border">
          Industrial AI Assistant v2.0
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-20 flex h-[60px] items-center justify-between gap-4 border-b border-border bg-card/95 px-6 backdrop-blur">
          <div className="relative w-full max-w-[420px]">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search machines, issues, solutions…"
              className="h-10 w-full rounded-full border border-border bg-secondary pl-11 pr-4 text-sm placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 hover:bg-secondary">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                3
              </span>
            </button>
            <div className="flex items-center gap-3">
              <div className="hidden text-right text-xs leading-tight md:block">
                <div className="font-semibold text-foreground">Marc Laurent</div>
                <div className="text-muted-foreground">Maintenance Lead</div>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                ML
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
