import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bot, User, Mic, Send, FileText, AlertCircle, Wrench, BookOpen } from "lucide-react";
import { LineChart, Line, ReferenceLine, ResponsiveContainer, YAxis } from "recharts";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { miniVibration } from "@/lib/mock-data";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat Assistant — IKB" },
      { name: "description", content: "Diagnose machine issues and analyze sensor data with the IKB AI assistant." },
    ],
  }),
  component: ChatPage,
});

type Msg =
  | { id: string; role: "ai" | "user"; kind: "text"; content: string; time: string }
  | { id: string; role: "ai"; kind: "diagnosis"; intro: string; time: string }
  | { id: string; role: "ai"; kind: "incidents"; intro: string; time: string };

const initialMsgs: Msg[] = [
  {
    id: "1",
    role: "ai",
    kind: "text",
    content:
      "Hello! I'm your Industrial Knowledge Brain assistant. I can help diagnose machine issues, analyze sensor data, and recommend solutions based on our knowledge base. How can I assist you today?",
    time: "11:12",
  },
  {
    id: "2",
    role: "user",
    kind: "text",
    content: "CNC Mill #3 is showing abnormal vibration levels. Can you help diagnose the issue?",
    time: "11:13",
  },
  {
    id: "3",
    role: "ai",
    kind: "diagnosis",
    intro: "I've analyzed the sensor data for CNC Mill #3. Here's what I found:",
    time: "11:13",
  },
  {
    id: "4",
    role: "user",
    kind: "text",
    content: "What are the similar past incidents?",
    time: "11:15",
  },
  {
    id: "5",
    role: "ai",
    kind: "incidents",
    intro: "I found 3 similar past incidents in the knowledge base:",
    time: "11:15",
  },
];

const suggestedChips = [
  "Show maintenance history",
  "Find similar incidents",
  "Recommend spare parts",
  "Generate maintenance report",
];

function ChatPage() {
  const [messages, setMessages] = useState<Msg[]>(initialMsgs);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const send = (text?: string) => {
    const value = (text ?? input).trim();
    if (!value) return;
    const id = Date.now().toString();
    setMessages((m) => [...m, { id, role: "user", kind: "text", content: value, time: now() }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [
        ...m,
        {
          id: id + "-r",
          role: "ai",
          kind: "text",
          content:
            "Based on current telemetry and the FMEA reference for the spindle assembly, I recommend a targeted bearing inspection. Would you like me to draft a work order?",
          time: now(),
        },
      ]);
    }, 1100);
  };

  return (
    <AppShell>
      <div className="flex h-[calc(100vh-60px)] overflow-hidden">
        {/* Chat column */}
        <section className="flex flex-1 flex-col border-r border-border bg-background">
          <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">AI Chat Assistant</h1>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-semibold text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  Online
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Powered by IKB knowledge graph</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((m) => (
                <MessageBubble key={m.id} msg={m} />
              ))}
              {typing && (
                <div className="flex items-end gap-2">
                  <Avatar role="ai" />
                  <div className="rounded-2xl rounded-bl-sm bg-secondary px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-muted-foreground" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-border bg-card px-6 py-4">
            <div className="mx-auto flex max-w-3xl items-center gap-2">
              <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2 focus-within:border-primary focus-within:bg-card focus-within:ring-2 focus-within:ring-primary/20">
                <button className="text-muted-foreground hover:text-foreground" aria-label="Voice input">
                  <Mic className="h-4 w-4" />
                </button>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  type="text"
                  placeholder="Ask about machine issues, diagnostics, solutions…"
                  className="h-8 flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <button
                onClick={() => send()}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow transition hover:opacity-90"
                aria-label="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-muted-foreground">
              Press Enter to send
            </div>
          </div>
        </section>

        {/* Context panel */}
        <aside className="hidden w-[320px] shrink-0 overflow-y-auto bg-card xl:block">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Context Panel
            </h2>
          </div>

          <div className="space-y-5 px-5 py-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Current Machine
              </div>
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                  <Wrench className="h-5 w-5 text-destructive" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">CNC Mill #3</div>
                  <StatusBadge status="alert" pulse />
                </div>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Live Sensor Data
              </div>
              <ul className="mt-2 space-y-2 text-sm">
                <SensorRow label="Vibration" value="4.1 mm/s" status="alert" />
                <SensorRow label="Temperature" value="68°C" status="ok" />
                <SensorRow label="RPM" value="1,450" status="warn" />
                <SensorRow label="Pressure" value="2.3 bar" status="ok" />
              </ul>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Vibration (15 min)
              </div>
              <div className="mt-2 h-[80px] rounded-lg border border-border bg-secondary/30 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={miniVibration}>
                    <YAxis hide domain={[0, 6]} />
                    <ReferenceLine y={3.5} stroke="oklch(0.628 0.224 27.5)" strokeDasharray="3 3" />
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke="oklch(0.66 0.13 210)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Risk Assessment
              </div>
              <div className="mt-2 space-y-2.5">
                <MiniRisk label="Failure" level="Medium" pct={55} color="bg-warning" textColor="text-warning" />
                <MiniRisk label="Downtime" level="Low" pct={20} color="bg-success" textColor="text-success" />
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Suggested Queries
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestedChips.map((c) => (
                  <button
                    key={c}
                    onClick={() => send(c)}
                    className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-foreground transition hover:border-primary hover:text-primary"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function now() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function Avatar({ role }: { role: "ai" | "user" }) {
  return role === "ai" ? (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
      <Bot className="h-4 w-4" />
    </div>
  ) : (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
      <User className="h-4 w-4" />
    </div>
  );
}

function MessageBubble({ msg }: { msg: Msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex items-end gap-2 ${isUser ? "justify-end" : ""}`}>
      {!isUser && <Avatar role="ai" />}
      <div className={`flex max-w-[78%] flex-col ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "rounded-br-sm bg-primary text-primary-foreground"
              : "rounded-bl-sm bg-secondary text-foreground"
          }`}
        >
          {msg.kind === "text" && <p>{msg.content}</p>}
          {msg.kind === "diagnosis" && (
            <div className="space-y-3">
              <p>{msg.intro}</p>
              <div className="space-y-2 rounded-lg border border-border bg-card p-3 text-foreground">
                <DiagRow icon={<AlertCircle className="h-4 w-4 text-destructive" />} label="Root Cause">
                  Bearing wear on spindle axis <span className="text-muted-foreground">(87% confidence)</span>
                </DiagRow>
                <DiagRow icon={<AlertCircle className="h-4 w-4 text-warning" />} label="Risk Level">
                  Medium-High
                </DiagRow>
                <DiagRow icon={<Wrench className="h-4 w-4 text-primary" />} label="Recommended Action">
                  Schedule bearing inspection within 24h
                </DiagRow>
                <DiagRow icon={<FileText className="h-4 w-4 text-muted-foreground" />} label="Reference">
                  <a href="#" className="text-primary underline-offset-2 hover:underline">
                    FMEA-2023-CNC-Mill-Spindle.pdf
                  </a>
                </DiagRow>
              </div>
            </div>
          )}
          {msg.kind === "incidents" && (
            <div className="space-y-3">
              <p>{msg.intro}</p>
              <div className="overflow-hidden rounded-lg border border-border bg-card text-foreground">
                <table className="w-full text-xs">
                  <thead className="bg-secondary text-[10px] uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-2.5 py-2 text-left font-semibold">Date</th>
                      <th className="px-2.5 py-2 text-left font-semibold">Machine</th>
                      <th className="px-2.5 py-2 text-left font-semibold">Issue</th>
                      <th className="px-2.5 py-2 text-left font-semibold">Resolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["2024-02", "CNC Mill #1", "Bearing wear", "Replaced spindle bearing"],
                      ["2023-11", "CNC Mill #3", "Vibration drift", "Re-aligned spindle"],
                      ["2023-07", "Lathe #5", "Bearing fatigue", "Lubrication + replace"],
                    ].map((r, i) => (
                      <tr key={i} className="border-t border-border">
                        {r.map((c, j) => (
                          <td key={j} className="px-2.5 py-2">{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <a href="#" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                <BookOpen className="h-3.5 w-3.5" /> View all in Knowledge Base
              </a>
            </div>
          )}
        </div>
        <span className="mt-1 text-[10px] text-muted-foreground">{msg.time}</span>
      </div>
      {isUser && <Avatar role="user" />}
    </div>
  );
}

function DiagRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 text-xs">
      <span className="mt-0.5">{icon}</span>
      <div>
        <span className="font-bold">{label}: </span>
        <span>{children}</span>
      </div>
    </div>
  );
}

function SensorRow({ label, value, status }: { label: string; value: string; status: "ok" | "warn" | "alert" }) {
  const dot =
    status === "ok" ? "bg-success" : status === "warn" ? "bg-warning" : "bg-destructive";
  return (
    <li className="flex items-center justify-between rounded-md border border-border bg-secondary/30 px-3 py-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="flex items-center gap-2 text-sm font-semibold">
        {value}
        <span className={`h-2 w-2 rounded-full ${dot} ${status === "alert" ? "alert-pulse" : ""}`} />
      </span>
    </li>
  );
}

function MiniRisk({ label, level, pct, color, textColor }: { label: string; level: string; pct: number; color: string; textColor: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-medium">{label}</span>
        <span className={`font-semibold ${textColor}`}>{level}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
