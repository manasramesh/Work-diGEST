import type { Provider } from "../types";

export const anthropicProvider: Provider = {
  name: "anthropic",
  async classifyAndExtract() {
    throw new Error("Anthropic provider not implemented yet.");
  },
};
