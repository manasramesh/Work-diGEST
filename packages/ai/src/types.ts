import type { ExtractionPayload } from "@work-digest/shared";

export type Classification = "create" | "update" | "query" | "mixed";

export type ProviderResponse = {
  classification: Classification;
  extraction: ExtractionPayload;
};

export type Provider = {
  name: string;
  classifyAndExtract: (input: string) => Promise<ProviderResponse>;
};
