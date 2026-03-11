import { create } from "zustand";

import { commands } from "@/lib/commands";

type Theme = "light" | "dark" | "auto";

type WritableSettingKey = "autoCheckUpdates" | "theme" | "accentPalette";

const BOOL_SETTING_KEYS: ReadonlySet<WritableSettingKey> = new Set([
  "autoCheckUpdates",
]);

const SETTING_KEY_MAP: Record<string, WritableSettingKey> = {
  auto_check_updates: "autoCheckUpdates",
  theme: "theme",
  accent_palette: "accentPalette",
};

interface SettingsStore {
  autoCheckUpdates: boolean;
  theme: Theme;
  accentPalette: string;
  loaded: boolean;

  loadSettings: () => Promise<void>;
  setSetting: (key: string, value: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  autoCheckUpdates: true,
  theme: "auto",
  accentPalette: "ocean",
  loaded: false,

  loadSettings: async () => {
    const settings = await commands.getSettings();
    set({
      autoCheckUpdates: settings.auto_check_updates !== "false",
      theme: (settings.theme as Theme) || "auto",
      accentPalette: settings.accent_palette || "ocean",
      loaded: true,
    });
  },

  setSetting: async (key: string, value: string) => {
    await commands.setSetting(key, value);
    const storeKey = SETTING_KEY_MAP[key];
    if (!storeKey) return;
    const parsed: string | boolean = BOOL_SETTING_KEYS.has(storeKey)
      ? value === "true"
      : value;
    set((state) => ({ ...state, [storeKey]: parsed }));
  },
}));
