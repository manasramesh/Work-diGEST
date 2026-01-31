import type { Provider } from "../types";
import { ExtractionSchema } from "@work-digest/shared";

export const openAiProvider: Provider = {
  name: "openai",
  async classifyAndExtract(input: string) {
    const payload = {
      entries: [
        {
          op: "create",
          type: "note",
          title: "OpenAI extraction placeholder",
          content: input || null,
          detailed_notes: null,
          priority: "medium",
          status: "pending",
          due_at: null,
          remind_at: null,
          project: null,
          tags: ["needs-implementation"],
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
