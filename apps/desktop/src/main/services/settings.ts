import Store from "electron-store";
import type { SettingsPayload } from "@work-digest/shared";

const defaults: SettingsPayload = {
  theme: "system",
  font: "inter",
  provider: "mock",
  quality: "balanced",
  followupQuestions: true,
};

const store = new Store<SettingsPayload>({
  name: "settings",
  defaults,
});

export const getSettings = () => store.store;

export const updateSettings = (next: Partial<SettingsPayload>) => {
  store.set(next);
  return store.store;
};
