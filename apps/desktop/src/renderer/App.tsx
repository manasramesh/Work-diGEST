import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  LayoutGrid,
  Notebook,
  Search,
  Settings,
  Sparkles,
  Timer,
  AlertTriangle,
} from "lucide-react";
import { useEntriesStore } from "./store/useEntriesStore";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { Badge } from "./components/ui/badge";
import { Separator } from "./components/ui/separator";
import { cn } from "./components/ui/utils";

const navigation = [
  { key: "today", label: "Today", icon: LayoutGrid },
  { key: "this_week", label: "This Week", icon: Calendar },
  { key: "upcoming", label: "Upcoming", icon: Timer },
  { key: "blockers", label: "Blockers", icon: AlertTriangle },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
  { key: "notes", label: "Notes & Updates", icon: Notebook },
  { key: "calendar", label: "Calendar", icon: Calendar },
  { key: "inbox", label: "Inbox", icon: ClipboardList },
  { key: "search", label: "Search", icon: Search },
];

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  return new Date(value).toLocaleString();
};

const priorityStyles: Record<string, string> = {
  critical: "bg-red-500/20 text-red-100",
  high: "bg-orange-500/20 text-orange-100",
  medium: "bg-slate-500/20 text-slate-100",
  low: "bg-emerald-500/20 text-emerald-100",
};

export default function App() {
  const {
    view,
    entries,
    selectedEntry,
    assistantResponse,
    settings,
    todaySummary,
    setView,
    loadEntries,
    loadTodaySummary,
    selectEntry,
    submitMessage,
    loadSettings,
    updateSettings,
    updateEntry,
  } = useEntriesStore();
  const [message, setMessage] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadSettings();
    loadTodaySummary();
  }, [loadSettings, loadTodaySummary]);

  useEffect(() => {
    if (view === "blockers") {
      loadEntries({ type: "blocker" });
    } else if (view === "completed") {
      loadEntries({ status: "done" });
    } else if (view === "notes") {
      loadEntries({ type: "note" });
    } else if (view === "inbox") {
      loadEntries({ triage_state: "inbox" });
    } else {
      loadEntries();
    }
  }, [view, loadEntries]);

  useEffect(() => {
    if (!settings) return;
    const root = document.documentElement;
    if (settings.theme === "system") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", settings.theme);
    }
    root.setAttribute("data-font", settings.font);
  }, [settings]);

  const handleSubmit = async () => {
    if (!message.trim()) return;
    await submitMessage(message.trim());
    setMessage("");
  };

  const viewLabel = useMemo(() => {
    return navigation.find((item) => item.key === view)?.label ?? "Today";
  }, [view]);

  const inspectorEntry = selectedEntry ?? entries[0] ?? null;

  return (
    <div className="flex h-screen w-full bg-slate-950 text-white">
      <aside className="flex w-72 flex-col gap-6 border-r border-white/10 bg-slate-950/60 px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">Work Digest Next</p>
            <h1 className="text-xl font-semibold">Work Hub</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>
            <Settings className="h-4 w-4" />
          </Button>
        </div>
        <div className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                onClick={() => setView(item.key as typeof view)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/70 transition hover:bg-white/5",
                  view === item.key && "bg-white/10 text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="mt-auto rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900/60 to-violet-900/50 p-4 shadow-panel">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-violet-300" />
            Today Snapshot
          </div>
          <div className="mt-3 space-y-2 text-xs text-white/70">
            <div className="flex items-center justify-between">
              <span>Overdue</span>
              <span>{todaySummary?.overdue.length ?? 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Due Today</span>
              <span>{todaySummary?.dueToday.length ?? 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Blockers</span>
              <span>{todaySummary?.blockers.length ?? 0}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col border-r border-white/10 bg-slate-950/40">
        <header className="flex items-center justify-between border-b border-white/10 px-8 py-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">{viewLabel}</p>
            <h2 className="text-2xl font-semibold">Stay on top of everything</h2>
          </div>
          <Button variant="outline" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            New entry
          </Button>
        </header>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex flex-1 gap-6 px-8 py-6">
            <section className="flex w-1/2 flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/40 p-6 shadow-panel">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/40">Digest Assistant</p>
                  <h3 className="text-lg font-semibold">Capture the day in one message</h3>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-100">Live</Badge>
              </div>
              <Textarea
                placeholder="Today with Jubin we discussed A/B/C. I should do A tomorrow..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>Structured only. No raw chat storage.</span>
                <Button size="sm" onClick={handleSubmit}>
                  Save digest
                </Button>
              </div>
              <Separator />
              <AnimatePresence mode="wait">
                <motion.div
                  key={assistantResponse?.summary ?? "empty"}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="space-y-3"
                >
                  <p className="text-sm text-white/80">
                    {assistantResponse?.summary ?? "Send a message to generate structured records."}
                  </p>
                  {assistantResponse?.followup && (
                    <div className="rounded-2xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm text-violet-100">
                      Follow-up: {assistantResponse.followup}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </section>

            <section className="flex w-1/2 flex-col gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Structured entries</h3>
                <Input placeholder="Filter or search" className="w-48" />
              </div>
              <div className="flex flex-1 flex-col gap-3 overflow-auto pr-2">
                {entries.length === 0 && (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 p-6 text-sm text-white/50">
                    No entries yet. Capture your first update in the assistant.
                  </div>
                )}
                {entries.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => selectEntry(entry)}
                    className={cn(
                      "flex flex-col gap-2 rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-left shadow-panel transition hover:border-white/30",
                      selectedEntry?.id === entry.id && "border-violet-500/60"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold">{entry.title}</h4>
                      <Badge className={priorityStyles[entry.priority] ?? ""}>
                        {entry.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-white/60">
                      {entry.content ?? "No additional details"}
                    </p>
                    <div className="flex items-center justify-between text-xs text-white/40">
                      <span>{entry.type.replace(/_/g, " ")}</span>
                      <span>{entry.status}</span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <aside className="flex w-96 flex-col gap-6 bg-slate-950/60 px-6 py-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">Inspector</p>
          <h3 className="text-lg font-semibold">Details & actions</h3>
        </div>
        {inspectorEntry ? (
          <div className="flex flex-1 flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-panel">
              <Input
                value={inspectorEntry.title}
                onChange={(event) =>
                  updateEntry(inspectorEntry.id, { title: event.target.value })
                }
              />
              <Textarea
                className="mt-3"
                value={inspectorEntry.content ?? ""}
                placeholder="Add supporting details"
                onChange={(event) =>
                  updateEntry(inspectorEntry.id, { content: event.target.value })
                }
              />
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-panel">
              <div className="flex items-center justify-between text-xs text-white/50">
                <span>Type</span>
                <span className="text-white">{inspectorEntry.type}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                <span>Status</span>
                <span className="text-white">{inspectorEntry.status}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                <span>Due</span>
                <span className="text-white">{formatDate(inspectorEntry.due_at)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                <span>Updated</span>
                <span className="text-white">{formatDate(inspectorEntry.updated_at)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-white/10 p-6 text-sm text-white/50">
            Select an entry to edit or enrich it.
          </div>
        )}
      </aside>

      <AnimatePresence>
        {showSettings && settings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-950 p-8 shadow-panel"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/40">Settings</p>
                  <h3 className="text-xl font-semibold">Personalize Work Digest Next</h3>
                </div>
                <Button variant="ghost" onClick={() => setShowSettings(false)}>
                  Close
                </Button>
              </div>
              <div className="mt-6 grid gap-4">
                <SettingRow label="Theme">
                  <div className="flex gap-2">
                    {["light", "dark", "system"].map((option) => (
                      <Button
                        key={option}
                        size="sm"
                        variant={settings.theme === option ? "default" : "outline"}
                        onClick={() => updateSettings({ theme: option as typeof settings.theme })}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="Font">
                  <div className="flex gap-2">
                    {["inter", "manrope"].map((option) => (
                      <Button
                        key={option}
                        size="sm"
                        variant={settings.font === option ? "default" : "outline"}
                        onClick={() => updateSettings({ font: option as typeof settings.font })}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="Provider">
                  <div className="flex gap-2">
                    {["openai", "mock"].map((option) => (
                      <Button
                        key={option}
                        size="sm"
                        variant={settings.provider === option ? "default" : "outline"}
                        onClick={() => updateSettings({ provider: option as typeof settings.provider })}
                      >
                        {option}
                      </Button>
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="Quality mode">
                  <div className="flex gap-2">
                    {[
                      { key: "cost_saver", label: "Cost Saver" },
                      { key: "balanced", label: "Balanced" },
                      { key: "best_quality", label: "Best Quality" },
                    ].map((option) => (
                      <Button
                        key={option.key}
                        size="sm"
                        variant={settings.quality === option.key ? "default" : "outline"}
                        onClick={() => updateSettings({ quality: option.key as typeof settings.quality })}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </SettingRow>
                <SettingRow label="Follow-up questions">
                  <div className="flex gap-2">
                    {[true, false].map((option) => (
                      <Button
                        key={String(option)}
                        size="sm"
                        variant={settings.followupQuestions === option ? "default" : "outline"}
                        onClick={() => updateSettings({ followupQuestions: option })}
                      >
                        {option ? "On" : "Off"}
                      </Button>
                    ))}
                  </div>
                </SettingRow>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const SettingRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/60 p-4">
    <span className="text-sm text-white/70">{label}</span>
    {children}
  </div>
);
