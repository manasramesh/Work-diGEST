import type { IpcApi } from "@work-digest/shared";

declare global {
  interface Window {
    workDigest: IpcApi;
  }
}
