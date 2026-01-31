import { describe, expect, it } from "vitest";
import { ExtractionSchema } from "../src/schema";

describe("ExtractionSchema", () => {
  it("validates minimal payload", () => {
    const payload = {
      entries: [
        {
          op: "create",
          type: "task",
          title: "Draft proposal",
          content: null,
          detailed_notes: null,
          priority: "medium",
          status: "pending",
          due_at: null,
          remind_at: null,
          project: null,
          tags: [],
          refs: [],
          links: [],
          recurrence: {
            is_recurring: false,
            rule: null,
            context: null,
          },
        },
      ],
      followup_question: {
        needed: false,
        question: null,
        missing_fields: [],
      },
    };

    expect(ExtractionSchema.parse(payload).entries).toHaveLength(1);
  });
});
