import Database from "better-sqlite3";
import { app } from "electron";
import { mkdirSync } from "fs";
import { join } from "path";

let db: Database.Database | null = null;

const migrations = [
  `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS entries (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    detailed_notes TEXT,
    source_type TEXT,
    source_context TEXT,
    mentioned_by TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    due_at TEXT,
    remind_at TEXT,
    snoozed_until TEXT,
    created_at TEXT,
    updated_at TEXT,
    completed_at TEXT,
    last_touched_at TEXT,
    is_recurring INTEGER DEFAULT 0,
    recurrence_rule TEXT,
    recurrence_context TEXT,
    parent_recurring_id TEXT,
    project TEXT,
    metadata TEXT,
    client_request_id TEXT UNIQUE,
    confidence REAL,
    triage_state TEXT DEFAULT 'accepted',
    deleted_at TEXT
  );

  CREATE TABLE IF NOT EXISTS entry_tags (
    entry_id TEXT NOT NULL,
    tag TEXT NOT NULL,
    FOREIGN KEY(entry_id) REFERENCES entries(id)
  );

  CREATE TABLE IF NOT EXISTS entry_refs (
    id TEXT PRIMARY KEY,
    entry_id TEXT NOT NULL,
    system TEXT NOT NULL,
    ref_id TEXT NOT NULL,
    ref_url TEXT,
    created_at TEXT,
    FOREIGN KEY(entry_id) REFERENCES entries(id)
  );

  CREATE TABLE IF NOT EXISTS entry_links (
    from_entry_id TEXT NOT NULL,
    to_entry_id TEXT NOT NULL,
    relation TEXT NOT NULL,
    created_at TEXT,
    FOREIGN KEY(from_entry_id) REFERENCES entries(id),
    FOREIGN KEY(to_entry_id) REFERENCES entries(id)
  );

  CREATE TABLE IF NOT EXISTS daily_logs (
    id TEXT PRIMARY KEY,
    date TEXT UNIQUE,
    started_at TEXT,
    ended_at TEXT,
    morning_focus TEXT,
    end_of_day_summary TEXT,
    manual_notes TEXT,
    tasks_completed INTEGER DEFAULT 0,
    tasks_created INTEGER DEFAULT 0,
    blockers_reported INTEGER DEFAULT 0,
    created_at TEXT
  );

  CREATE VIRTUAL TABLE IF NOT EXISTS entries_fts USING fts5(
    title,
    content,
    detailed_notes,
    source_context,
    mentioned_by,
    project,
    content='entries',
    content_rowid='rowid'
  );

  CREATE TRIGGER IF NOT EXISTS entries_ai AFTER INSERT ON entries BEGIN
    INSERT INTO entries_fts(rowid, title, content, detailed_notes, source_context, mentioned_by, project)
    VALUES (new.rowid, new.title, new.content, new.detailed_notes, new.source_context, new.mentioned_by, new.project);
  END;

  CREATE TRIGGER IF NOT EXISTS entries_ad AFTER DELETE ON entries BEGIN
    INSERT INTO entries_fts(entries_fts, rowid, title, content, detailed_notes, source_context, mentioned_by, project)
    VALUES('delete', old.rowid, old.title, old.content, old.detailed_notes, old.source_context, old.mentioned_by, old.project);
  END;

  CREATE TRIGGER IF NOT EXISTS entries_au AFTER UPDATE ON entries BEGIN
    INSERT INTO entries_fts(entries_fts, rowid, title, content, detailed_notes, source_context, mentioned_by, project)
    VALUES('delete', old.rowid, old.title, old.content, old.detailed_notes, old.source_context, old.mentioned_by, old.project);
    INSERT INTO entries_fts(rowid, title, content, detailed_notes, source_context, mentioned_by, project)
    VALUES (new.rowid, new.title, new.content, new.detailed_notes, new.source_context, new.mentioned_by, new.project);
  END;

  CREATE INDEX IF NOT EXISTS idx_entries_status ON entries(status);
  CREATE INDEX IF NOT EXISTS idx_entries_type ON entries(type);
  CREATE INDEX IF NOT EXISTS idx_entries_due_at ON entries(due_at);
  CREATE INDEX IF NOT EXISTS idx_entries_remind_at ON entries(remind_at);
  CREATE INDEX IF NOT EXISTS idx_entries_completed_at ON entries(completed_at);
  CREATE INDEX IF NOT EXISTS idx_entries_snoozed_until ON entries(snoozed_until);
  CREATE INDEX IF NOT EXISTS idx_entries_project ON entries(project);
  CREATE INDEX IF NOT EXISTS idx_entries_last_touched_at ON entries(last_touched_at);
  CREATE INDEX IF NOT EXISTS idx_entries_triage_state ON entries(triage_state);
  `,
];

export const getDb = () => {
  if (db) return db;
  const dataDir = (() => {
    try {
      return app.getPath("userData");
    } catch {
      return process.cwd();
    }
  })();
  mkdirSync(dataDir, { recursive: true });
  const dbPath =
    process.env.WORK_DIGEST_DB_PATH ??
    (process.env.NODE_ENV === "test" ? ":memory:" : join(dataDir, "work-digest.sqlite"));
  db = new Database(dbPath);

  migrations.forEach((statement) => {
    db?.exec(statement);
  });

  return db as Database.Database;
};

export const closeDb = () => {
  db?.close();
  db = null;
};
