import { z } from "zod";

export const EntryTypeSchema = z.enum([
  "task",
  "note",
  "reminder",
  "learning",
  "follow_up",
  "meeting_note",
  "decision",
  "blocker",
  "idea",
  "discussion_point",
]);

export const PrioritySchema = z.enum(["critical", "high", "medium", "low"]);
export const StatusSchema = z.enum([
  "pending",
  "in_progress",
  "done",
  "cancelled",
  "deferred",
]);

export const EntryRefSchema = z.object({
  system: z.enum(["jira", "gitlab", "panther", "confluence", "other"]),
  ref_id: z.string(),
  ref_url: z.string().nullable(),
});

export const EntryLinkSchema = z.object({
  relation: z.enum([
    "blocks",
    "relates_to",
    "parent_of",
    "caused_by",
    "duplicate_of",
  ]),
  to_title_or_id: z.string(),
});

export const RecurrenceSchema = z.object({
  is_recurring: z.boolean(),
  rule: z.string().nullable(),
  context: z.string().nullable(),
});

export const ExtractionEntrySchema = z.object({
  op: z.enum(["create", "update"]),
  entry_id: z.string().optional(),
  type: EntryTypeSchema,
  title: z.string(),
  content: z.string().nullable(),
  detailed_notes: z.string().nullable(),
  priority: PrioritySchema,
  status: StatusSchema,
  due_at: z.string().nullable(),
  remind_at: z.string().nullable(),
  project: z.string().nullable(),
  tags: z.array(z.string()),
  refs: z.array(EntryRefSchema),
  links: z.array(EntryLinkSchema),
  recurrence: RecurrenceSchema,
});

export const FollowupSchema = z.object({
  needed: z.boolean(),
  question: z.string().nullable(),
  missing_fields: z.array(z.string()),
});

export const ExtractionSchema = z.object({
  entries: z.array(ExtractionEntrySchema),
  followup_question: FollowupSchema,
});

export type ExtractionPayload = z.infer<typeof ExtractionSchema>;
export type ExtractionEntry = z.infer<typeof ExtractionEntrySchema>;
export type EntryType = z.infer<typeof EntryTypeSchema>;
export type EntryStatus = z.infer<typeof StatusSchema>;
export type EntryPriority = z.infer<typeof PrioritySchema>;
