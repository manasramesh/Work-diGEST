import { getDb } from "../db/client";

const sanitize = (query: string) =>
  query
    .replace(/[^\w\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => `${token}*`)
    .join(" AND ");

export const searchEntries = (query: string) => {
  const db = getDb();
  const sanitized = sanitize(query);
  if (!sanitized) return [];

  return db
    .prepare(
      `SELECT entries.* FROM entries_fts
       JOIN entries ON entries_fts.rowid = entries.rowid
       WHERE entries_fts MATCH @query AND entries.deleted_at IS NULL
       ORDER BY bm25(entries_fts)`
    )
    .all({ query: sanitized });
};
