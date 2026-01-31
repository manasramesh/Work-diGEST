import { contextBridge, ipcRenderer } from "electron";
import type { IpcApi } from "@work-digest/shared";

const api: IpcApi = {
  listEntries: (filter) => ipcRenderer.invoke("entries:list", filter),
  getEntry: (id) => ipcRenderer.invoke("entries:get", id),
  updateEntry: (id, payload) => ipcRenderer.invoke("entries:update", id, payload),
  searchEntries: (query) => ipcRenderer.invoke("entries:search", query),
  createFromMessage: (message) => ipcRenderer.invoke("assistant:process", message),
  getTodaySummary: () => ipcRenderer.invoke("workflow:today"),
  getSettings: () => ipcRenderer.invoke("settings:get"),
  updateSettings: (settings) => ipcRenderer.invoke("settings:update", settings),
  exportData: () => ipcRenderer.invoke("export:data"),
  importData: (payload) => ipcRenderer.invoke("import:data", payload),
};

contextBridge.exposeInMainWorld("workDigest", api);

export type WorkDigestApi = typeof api;
