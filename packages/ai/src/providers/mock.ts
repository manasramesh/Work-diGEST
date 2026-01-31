import type { Provider } from "../types";
import { ExtractionSchema } from "@work-digest/shared";

export const mockProvider: Provider = {
  name: "mock",
  async classifyAndExtract(input: string) {
    const payload = {
      entries: [
        {
          op: "create",
          type: "task",
          title: input.slice(0, 60) || "New task",
          content: input || null,
          detailed_notes: null,
          priority: "medium",
          status: "pending",
          due_at: null,
          remind_at: null,
          project: null,
          tags: [],
          refs: [],
          links: [],
          recurrence: { is_recurring: false, rule: null, context: null },
        },
      ],
      followup_question: {
        needed: false,
        question: null,
        missing_fields: [],
      },
    };

    return {
      classification: "create",
      extraction: ExtractionSchema.parse(payload),
    };
  },
};
