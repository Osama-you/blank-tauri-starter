import { beforeEach, describe, expect, it, vi } from "vitest";

import { useSettingsStore } from "./settingsStore";

vi.mock("@/lib/commands", () => ({
  commands: {
    getSettings: vi.fn().mockResolvedValue({
      auto_check_updates: "true",
      theme: "dark",
      accent_palette: "ember",
    }),
    setSetting: vi.fn().mockResolvedValue(undefined),
  },
}));

describe("settingsStore", () => {
  beforeEach(() => {
    useSettingsStore.setState({
      autoCheckUpdates: true,
      theme: "auto",
      accentPalette: "ocean",
      loaded: false,
    });
  });

  it("loads persisted settings from the backend", async () => {
    await useSettingsStore.getState().loadSettings();

    const state = useSettingsStore.getState();
    expect(state.loaded).toBe(true);
    expect(state.autoCheckUpdates).toBe(true);
    expect(state.theme).toBe("dark");
    expect(state.accentPalette).toBe("ember");
  });

  it("maps boolean settings when updating the store", async () => {
    await useSettingsStore.getState().setSetting("auto_check_updates", "false");
    expect(useSettingsStore.getState().autoCheckUpdates).toBe(false);
  });

  it("maps string settings when updating the store", async () => {
    await useSettingsStore.getState().setSetting("accent_palette", "forest");
    expect(useSettingsStore.getState().accentPalette).toBe("forest");
  });
});
