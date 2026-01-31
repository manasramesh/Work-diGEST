import { randomUUID } from "crypto";
import type { ExtractionEntry } from "@work-digest/shared";
import { nowIso } from "@work-digest/shared";
import { getDb } from "../db/client";

export type EntryFilter = {
  status?: string;
  type?: string;
  triage_state?: string;
  dateRange?: { from: string; to: string };
};

export const listEntries = (filter: EntryFilter = {}) => {
  const db = getDb();
  const conditions: string[] = ["deleted_at IS NULL"]; 
  const params: Record<string, string> = {};

  if (filter.status) {
    conditions.push("status = @status");
    params.status = filter.status;
  }
  if (filter.type) {
    conditions.push("type = @type");
    params.type = filter.type;
  }
  if (filter.triage_state) {
    conditions.push("triage_state = @triage_state");
    params.triage_state = filter.triage_state;
  }
  if (filter.dateRange) {
    conditions.push("due_at BETWEEN @from AND @to");
    params.from = filter.dateRange.from;
    params.to = filter.dateRange.to;
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  return db
    .prepare(`SELECT * FROM entries ${where} ORDER BY last_touched_at DESC, created_at DESC`)
    .all(params);
};

export const getEntry = (id: string) => {
  const db = getDb();
  return db.prepare("SELECT * FROM entries WHERE id = ?").get(id) ?? null;
};

export const createEntryFromExtraction = (entry: ExtractionEntry, requestId: string, index = 0) => {
  const db = getDb();
  const now = nowIso();
  const id = entry.entry_id ?? randomUUID();
  const stmt = db.prepare(
    `INSERT INTO entries (
      id, type, title, content, detailed_notes, priority, status, due_at, remind_at,
      created_at, updated_at, last_touched_at, project, metadata, client_request_id,
      is_recurring, recurrence_rule, recurrence_context
    ) VALUES (
      @id, @type, @title, @content, @detailed_notes, @priority, @status, @due_at, @remind_at,
      @created_at, @updated_at, @last_touched_at, @project, @metadata, @client_request_id,
      @is_recurring, @recurrence_rule, @recurrence_context
    )`
  );

  stmt.run({
    id,
    type: entry.type,
    title: entry.title,
    content: entry.content,
    detailed_notes: entry.detailed_notes,
    priority: entry.priority,
    status: entry.status,
    due_at: entry.due_at,
    remind_at: entry.remind_at,
    created_at: now,
    updated_at: now,
    last_touched_at: now,
    project: entry.project,
    metadata: JSON.stringify({ tags: entry.tags, refs: entry.refs, links: entry.links }),
    client_request_id: `${requestId}-${index}`,
    is_recurring: entry.recurrence.is_recurring ? 1 : 0,
    recurrence_rule: entry.recurrence.rule,
    recurrence_context: entry.recurrence.context,
  });

  return getEntry(id);
};

export const updateEntry = (id: string, payload: Record<string, unknown>) => {
  const db = getDb();
  const now = nowIso();
  const updates = {
    ...payload,
    updated_at: now,
    last_touched_at: now,
  };

  const columns = Object.keys(updates)
    .map((key) => `${key} = @${key}`)
    .join(", ");
  const stmt = db.prepare(`UPDATE entries SET ${columns} WHERE id = @id`);
  stmt.run({ id, ...updates });
  return getEntry(id);
};
