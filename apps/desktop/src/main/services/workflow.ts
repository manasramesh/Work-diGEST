import { randomUUID } from "crypto";
import { nowIso } from "@work-digest/shared";
import { getDb } from "../db/client";
import { listEntries } from "./entries";

const todayRange = () => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return { from: start.toISOString(), to: end.toISOString() };
};

export const startDay = (morningFocus: string) => {
  const db = getDb();
  const now = nowIso();
  db.prepare(
    `INSERT OR IGNORE INTO daily_logs (id, date, started_at, morning_focus, created_at)
     VALUES (@id, @date, @started_at, @morning_focus, @created_at)`
  ).run({
    id: randomUUID(),
    date: now.slice(0, 10),
    started_at: now,
    morning_focus: morningFocus,
    created_at: now,
  });
};

export const endDay = (summary: string) => {
  const db = getDb();
  const now = nowIso();
  db.prepare(
    `UPDATE daily_logs SET ended_at = @ended_at, end_of_day_summary = @summary
     WHERE date = @date`
  ).run({
    ended_at: now,
    summary,
    date: now.slice(0, 10),
  });
};

export const getTodaySummary = () => {
  const today = todayRange();
  const overdue = listEntries({ status: "pending" }).filter(
    (entry) => entry.due_at && entry.due_at < today.from
  );
  const dueToday = listEntries({ status: "pending", dateRange: today });
  const remindersToday = listEntries({ status: "pending" }).filter(
    (entry) => entry.remind_at && entry.remind_at >= today.from && entry.remind_at <= today.to
  );
  const inProgress = listEntries({ status: "in_progress" });
  const blockers = listEntries({ type: "blocker" });

  return {
    overdue,
    dueToday,
    remindersToday,
    recurringToday: [],
    inProgress,
    blockers,
  };
};
