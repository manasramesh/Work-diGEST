import { create } from "zustand";
import type { CreateFromMessageResponse, EntryRecord, SettingsPayload, TodaySummary } from "@work-digest/shared";

type ViewKey =
  | "today"
  | "this_week"
  | "upcoming"
  | "blockers"
  | "completed"
  | "notes"
  | "calendar"
  | "search"
  | "inbox";

type EntriesState = {
  view: ViewKey;
  entries: EntryRecord[];
  selectedEntry: EntryRecord | null;
  assistantResponse: CreateFromMessageResponse | null;
  settings: SettingsPayload | null;
  todaySummary: TodaySummary | null;
  setView: (view: ViewKey) => void;
  loadEntries: (filter?: { status?: string; type?: string; triage_state?: string }) => Promise<void>;
  loadTodaySummary: () => Promise<void>;
  selectEntry: (entry: EntryRecord | null) => void;
  submitMessage: (message: string) => Promise<void>;
  loadSettings: () => Promise<void>;
  updateSettings: (settings: Partial<SettingsPayload>) => Promise<void>;
  updateEntry: (id: string, payload: Partial<EntryRecord>) => Promise<void>;
};

export const useEntriesStore = create<EntriesState>((set, get) => ({
  view: "today",
  entries: [],
  selectedEntry: null,
  assistantResponse: null,
  settings: null,
  todaySummary: null,
  setView: (view) => set({ view }),
  loadEntries: async (filter) => {
    const entries = await window.workDigest.listEntries(filter);
    set({ entries });
  },
  loadTodaySummary: async () => {
    const todaySummary = await window.workDigest.getTodaySummary();
    set({ todaySummary });
  },
  selectEntry: (entry) => set({ selectedEntry: entry }),
  submitMessage: async (message) => {
    const response = await window.workDigest.createFromMessage(message);
    set({ assistantResponse: response });
    await get().loadEntries();
  },
  loadSettings: async () => {
    const settings = await window.workDigest.getSettings();
    set({ settings });
  },
  updateSettings: async (settings) => {
    const updated = await window.workDigest.updateSettings(settings);
    set({ settings: updated });
  },
  updateEntry: async (id, payload) => {
    const updated = await window.workDigest.updateEntry(id, payload);
    set((state) => ({
      entries: state.entries.map((entry) => (entry.id === id ? updated : entry)),
      selectedEntry: state.selectedEntry?.id === id ? updated : state.selectedEntry,
    }));
  },
}));
