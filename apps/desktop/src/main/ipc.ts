import { ipcMain } from "electron";
import { listEntries, getEntry, updateEntry } from "./services/entries";
import { searchEntries } from "./services/search";
import { processMessage } from "./ai/pipeline";
import { getTodaySummary } from "./services/workflow";
import { getSettings, updateSettings } from "./services/settings";
import { exportData, importData } from "./services/export";

export const registerIpcHandlers = () => {
  ipcMain.handle("entries:list", (_event, filter) => listEntries(filter));
  ipcMain.handle("entries:get", (_event, id) => getEntry(id));
  ipcMain.handle("entries:update", (_event, id, payload) => updateEntry(id, payload));
  ipcMain.handle("entries:search", (_event, query) => searchEntries(query));
  ipcMain.handle("assistant:process", (_event, message) => processMessage(message));
  ipcMain.handle("workflow:today", () => getTodaySummary());
  ipcMain.handle("settings:get", () => getSettings());
  ipcMain.handle("settings:update", (_event, settings) => updateSettings(settings));
  ipcMain.handle("export:data", () => exportData());
  ipcMain.handle("import:data", (_event, payload) => importData(payload));
};
