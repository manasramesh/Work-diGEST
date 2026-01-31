import { getDb } from "../db/client";

export const exportData = () => {
  const db = getDb();
  const entries = db.prepare("SELECT * FROM entries").all();
  const logs = db.prepare("SELECT * FROM daily_logs").all();
  return JSON.stringify({ entries, logs }, null, 2);
};

export const importData = (payload: string) => {
  const db = getDb();
  const parsed = JSON.parse(payload) as { entries?: Record<string, unknown>[]; logs?: Record<string, unknown>[] };

  const insertEntry = db.prepare(
    `INSERT OR IGNORE INTO entries (
      id, type, title, content, detailed_notes, priority, status, due_at, remind_at,
      snoozed_until, created_at, updated_at, completed_at, last_touched_at, project,
      metadata, client_request_id, confidence, triage_state, deleted_at
    ) VALUES (
      @id, @type, @title, @content, @detailed_notes, @priority, @status, @due_at, @remind_at,
      @snoozed_until, @created_at, @updated_at, @completed_at, @last_touched_at, @project,
      @metadata, @client_request_id, @confidence, @triage_state, @deleted_at
    )`
  );

  const insertLog = db.prepare(
    `INSERT OR IGNORE INTO daily_logs (
      id, date, started_at, ended_at, morning_focus, end_of_day_summary, manual_notes,
      tasks_completed, tasks_created, blockers_reported, created_at
    ) VALUES (
      @id, @date, @started_at, @ended_at, @morning_focus, @end_of_day_summary, @manual_notes,
      @tasks_completed, @tasks_created, @blockers_reported, @created_at
    )`
  );

  const transaction = db.transaction(() => {
    parsed.entries?.forEach((entry) => insertEntry.run(entry));
    parsed.logs?.forEach((log) => insertLog.run(log));
  });

  transaction();
};
