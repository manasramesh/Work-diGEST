import type { Provider } from "../types";

export const geminiProvider: Provider = {
  name: "gemini",
  async classifyAndExtract() {
    throw new Error("Gemini provider not implemented yet.");
  },
};
