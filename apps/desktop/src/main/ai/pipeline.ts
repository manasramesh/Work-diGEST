import { randomUUID } from "crypto";
import { ExtractionSchema, resolveRelativeDate } from "@work-digest/shared";
import { mockProvider, openAiProvider } from "@work-digest/ai";
import { createEntryFromExtraction, getEntry } from "../services/entries";
import { getDb } from "../db/client";
import { getSettings } from "../services/settings";

const providers = {
  mock: mockProvider,
  openai: openAiProvider,
};

const detectAmbiguity = (input: string) => {
  const result = resolveRelativeDate(input);
  if (result.ambiguous) {
    const phrase = input.match(/tomorrow|next week/i)?.[0] ?? "that";
    return {
      needed: true,
      question: `Can you share the exact date/time for ${phrase}?`,
      missing_fields: ["due_at"],
    };
  }
  return { needed: false, question: null, missing_fields: [] };
};

export const processMessage = async (input: string) => {
  const settings = getSettings();
  const provider = providers[settings.provider];
  const response = await provider.classifyAndExtract(input);
  const extraction = ExtractionSchema.parse(response.extraction);

  const ambiguity = detectAmbiguity(input);
  if (settings.followupQuestions && ambiguity.needed) {
    extraction.followup_question = ambiguity;
  }

  const createdEntries = [] as ReturnType<typeof getEntry>[];
  const db = getDb();
  const requestId = randomUUID();

  const insert = db.transaction(() => {
    extraction.entries.forEach((entry, index) => {
      if (entry.op === "create") {
        const created = createEntryFromExtraction(entry, requestId, index);
        if (created) createdEntries.push(created);
      }
    });
  });

  insert();

  return {
    extraction,
    created: createdEntries,
    followup: extraction.followup_question.needed
      ? extraction.followup_question.question
      : null,
    summary: createdEntries.length
      ? `Saved ${createdEntries.length} item(s): ${createdEntries.map((entry) => entry?.title).join(", ")}.`
      : "No new items saved.",
  };
};
