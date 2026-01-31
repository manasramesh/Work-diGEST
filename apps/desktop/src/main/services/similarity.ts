import { getDb } from "../db/client";

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const jaccard = (a: string[], b: string[]) => {
  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = [...setA].filter((item) => setB.has(item));
  const union = new Set([...setA, ...setB]);
  return intersection.length / Math.max(union.size, 1);
};

export const findSimilarEntries = (title: string, threshold = 0.5) => {
  const db = getDb();
  const tokens = normalize(title);
  const rows = db
    .prepare("SELECT id, title, type, status, created_at FROM entries WHERE deleted_at IS NULL")
    .all();

  return rows
    .map((row) => ({
      ...row,
      score: jaccard(tokens, normalize(row.title)),
    }))
    .filter((row) => row.score >= threshold)
    .sort((a, b) => b.score - a.score);
};
