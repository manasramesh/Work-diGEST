import { beforeEach, describe, expect, it } from "vitest";
import { randomUUID } from "crypto";
import { getDb } from "../src/main/db/client";
import { findSimilarEntries } from "../src/main/services/similarity";

const seedEntry = (title: string) => {
  const db = getDb();
  db.prepare(
    `INSERT INTO entries (id, type, title, created_at, updated_at, last_touched_at)
     VALUES (@id, @type, @title, @created_at, @updated_at, @last_touched_at)`
  ).run({
    id: randomUUID(),
    type: "task",
    title,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    last_touched_at: new Date().toISOString(),
  });
};

describe("similarity detection", () => {
  beforeEach(() => {
    process.env.NODE_ENV = "test";
    const db = getDb();
    db.exec("DELETE FROM entries");
  });

  it("returns close matches", () => {
    seedEntry("Follow up with Jubin on A/B test");
    seedEntry("Write release notes");

    const results = findSimilarEntries("Follow up Jubin A/B", 0.4);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toContain("Jubin");
  });
});
