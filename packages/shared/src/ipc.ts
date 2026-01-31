import type { ExtractionPayload } from "./schema";

export type EntryRecord = {
  id: string;
  type: string;
  title: string;
  content: string | null;
  detailed_notes: string | null;
  priority: string;
  status: string;
  due_at: string | null;
  remind_at: string | null;
  snoozed_until: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  last_touched_at: string | null;
  project: string | null;
  metadata: string | null;
  triage_state: string;
};

export type SettingsPayload = {
  theme: "light" | "dark" | "system";
  font: "inter" | "manrope";
  provider: "openai" | "mock";
  quality: "cost_saver" | "balanced" | "best_quality";
  followupQuestions: boolean;
};

export type TodaySummary = {
  overdue: EntryRecord[];
  dueToday: EntryRecord[];
  remindersToday: EntryRecord[];
  recurringToday: EntryRecord[];
  inProgress: EntryRecord[];
  blockers: EntryRecord[];
};

export type CreateFromMessageResponse = {
  extraction: ExtractionPayload;
  created: EntryRecord[];
  followup: string | null;
  summary: string;
};

export type IpcApi = {
  listEntries: (filter?: {
    status?: string;
    type?: string;
    triage_state?: string;
    dateRange?: { from: string; to: string };
  }) => Promise<EntryRecord[]>;
  getEntry: (id: string) => Promise<EntryRecord | null>;
  createFromMessage: (message: string) => Promise<CreateFromMessageResponse>;
  updateEntry: (id: string, payload: Partial<EntryRecord>) => Promise<EntryRecord>;
  searchEntries: (query: string) => Promise<EntryRecord[]>;
  getTodaySummary: () => Promise<TodaySummary>;
  getSettings: () => Promise<SettingsPayload>;
  updateSettings: (settings: Partial<SettingsPayload>) => Promise<SettingsPayload>;
  exportData: () => Promise<string>;
  importData: (payload: string) => Promise<void>;
};
