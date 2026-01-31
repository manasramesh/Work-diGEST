import { beforeEach, describe, expect, it } from "vitest";
import type { ExtractionEntry } from "@work-digest/shared";
import { getDb } from "../src/main/db/client";
import { createEntryFromExtraction, listEntries } from "../src/main/services/entries";

const baseEntry: ExtractionEntry = {
  op: "create",
  type: "task",
  title: "Prepare weekly recap",
  content: "Draft updates",
  detailed_notes: null,
  priority: "high",
  status: "pending",
  due_at: new Date().toISOString(),
  remind_at: null,
  project: "Work Digest",
  tags: ["weekly"],
  refs: [],
  links: [],
  recurrence: { is_recurring: false, rule: null, context: null },
};

describe("entries filters", () => {
  beforeEach(() => {
    process.env.NODE_ENV = "test";
    const db = getDb();
    db.exec("DELETE FROM entries");
  });

  it("filters by status and type", () => {
    createEntryFromExtraction(baseEntry, "req-1");
    createEntryFromExtraction({ ...baseEntry, type: "note", status: "done" }, "req-2");

    const pendingTasks = listEntries({ status: "pending", type: "task" });
    expect(pendingTasks).toHaveLength(1);
    expect(pendingTasks[0].title).toBe("Prepare weekly recap");
  });
});
