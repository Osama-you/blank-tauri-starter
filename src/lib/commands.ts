import { invoke } from "@tauri-apps/api/core";

export type AppSettings = Record<string, string>;

export const commands = {
  // Clipboard
  copyText: (text: string) => invoke("copy_text", { text }),

  // Settings
  getSettings: () => invoke<AppSettings>("get_settings"),
  setSetting: (key: string, value: string) =>
    invoke("set_setting", { key, value }),
};
