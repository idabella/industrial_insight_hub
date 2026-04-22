import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, FileText, Eye, Download, Bot } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { documents } from "@/lib/mock-data";

export const Route = createFileRoute("/knowledge-base")({
  head: () => ({
    meta: [
      { title: "Knowledge Base — IKB" },
      { name: "description", content: "Industrial documentation, procedures, FMEA reports, and SOPs." },
    ],
  }),
  component: KnowledgeBasePage,
});

const categories = ["All", "Documents", "FMEA", "Procedure", "Incident Report", "SOP", "Training"];

function KnowledgeBasePage() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("All");

  const filtered = useMemo(() => {
    return documents.filter((d) => {
      const q = query.toLowerCase();
      const matchQ =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q) ||
        d.machines.join(" ").toLowerCase().includes(q);
      const matchC = active === "All" || active === "Documents" || d.category === active;
      return matchQ && matchC;
    });
  }, [query, active]);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1500px] space-y-6 px-6 py-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Knowledge Base</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Industrial documentation, procedures, and expertise
          </p>
        </header>

        {/* Big search */}
        <div className="rounded-xl border border-border bg-card p-2 shadow-[var(--shadow-card)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documents, procedures, FMEA reports, solutions…"
              className="h-14 w-full rounded-lg bg-transparent pl-14 pr-5 text-base placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                active === c
                  ? "bg-primary text-primary-foreground shadow"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Featured */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Recently Added
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {documents.slice(0, 4).map((d) => (
              <div
                key={d.id}
                className="card-hover w-[280px] shrink-0 rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
              >
                <div className="mb-2 inline-flex items-center gap-1.5 rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                  {d.type}
                </div>
                <h3 className="line-clamp-2 text-sm font-bold">{d.title}</h3>
                <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{d.excerpt}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{d.date}</span>
                  <button className="font-semibold text-primary hover:underline">View</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Main: grid + graph */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-3">
            {filtered.map((d) => (
              <article
                key={d.id}
                className="card-hover flex flex-col rounded-xl border border-border bg-card p-4 shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white ${
                      d.type === "PDF" ? "bg-destructive" : "bg-info"
                    }`}
                  >
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-bold leading-snug">{d.title}</h3>
                    <span className="mt-1 inline-block rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {d.category}
                    </span>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-xs text-muted-foreground">{d.excerpt}</p>

                <div className="mt-3 flex flex-wrap gap-1">
                  {d.machines.slice(0, 3).map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
                    >
                      {m}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px]">
                  <span className="text-muted-foreground">
                    {d.date} · {d.author}
                  </span>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <button className="rounded p-1 hover:bg-secondary hover:text-foreground" aria-label="View">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button className="rounded p-1 hover:bg-secondary hover:text-foreground" aria-label="Download">
                      <Download className="h-4 w-4" />
                    </button>
                    <button className="rounded p-1 hover:bg-secondary hover:text-primary" aria-label="Ask AI">
                      <Bot className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Graph sidebar */}
          <aside className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)] lg:col-span-1">
            <h3 className="text-sm font-semibold">Knowledge Relationships</h3>
            <p className="text-[11px] text-muted-foreground">Click a node to filter</p>

            <KnowledgeGraph />

            <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-[11px]">
              <Legend color="bg-info" label="Machine" />
              <Legend color="bg-destructive" label="Failure" />
              <Legend color="bg-success" label="Solution" />
              <Legend color="bg-muted-foreground" label="Document" />
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

function KnowledgeGraph() {
  // Simple SVG mini knowledge graph.
  const nodes = [
    { id: "machine", x: 130, y: 100, color: "var(--info)", label: "CNC Mill #3", r: 22 },
    { id: "failure", x: 50, y: 50, color: "var(--destructive)", label: "Bearing wear", r: 16 },
    { id: "failure2", x: 50, y: 160, color: "var(--destructive)", label: "Vibration", r: 16 },
    { id: "doc", x: 220, y: 50, color: "#94a3b8", label: "FMEA-23", r: 14 },
    { id: "sol", x: 220, y: 160, color: "var(--success)", label: "Replace", r: 16 },
  ];
  const edges: [string, string][] = [
    ["machine", "failure"],
    ["machine", "failure2"],
    ["machine", "doc"],
    ["failure", "sol"],
    ["failure2", "sol"],
  ];
  const map = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <svg viewBox="0 0 280 220" className="mt-3 w-full">
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={map[a].x}
          y1={map[a].y}
          x2={map[b].x}
          y2={map[b].y}
          stroke="oklch(0.85 0.01 256)"
          strokeWidth="1.5"
        />
      ))}
      {nodes.map((n) => (
        <g key={n.id} className="cursor-pointer">
          <circle cx={n.x} cy={n.y} r={n.r} fill={n.color} opacity="0.9" />
          <text
            x={n.x}
            y={n.y + n.r + 12}
            textAnchor="middle"
            className="fill-foreground"
            fontSize="9"
            fontWeight="600"
          >
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
