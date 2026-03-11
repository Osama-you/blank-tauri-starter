import { useEffect, useState } from "react";

import { StarterHome } from "@/components/Home/StarterHome";
import { Settings } from "@/components/Settings/Settings";
import { UpdateBanner } from "@/components/Shared/UpdateBanner";
import { getPalette } from "@/lib/palettes";
import { useSettingsStore } from "@/stores/settingsStore";

type AppMode = "home" | "settings";

function usePalette() {
  const accentPalette = useSettingsStore((s) => s.accentPalette);
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    const palette = getPalette(accentPalette);
    const root = document.documentElement;
    const c1 = isDark ? palette.c1Dark : palette.c1;
    const c2 = isDark ? palette.c2Dark : palette.c2;
    root.style.setProperty("--color-accent", c1);
    root.style.setProperty("--color-accent-2", c2);
    const parts = c1.split(" ");
    const l = parseFloat(parts[2]);
    root.style.setProperty(
      "--color-accent-hover",
      `${parts[0]} ${parts[1]} ${Math.min(l + 8, 90)}%`,
    );
  }, [accentPalette, theme]);
}

function useTheme() {
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (resolved: "light" | "dark") => {
      root.classList.toggle("dark", resolved === "dark");
    };

    if (theme === "auto") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      applyTheme(mq.matches ? "dark" : "light");
      const handler = (e: MediaQueryListEvent) =>
        applyTheme(e.matches ? "dark" : "light");
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    } else {
      applyTheme(theme);
    }
  }, [theme]);
}

export default function App() {
  const [mode, setMode] = useState<AppMode>("home");

  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useTheme();
  usePalette();

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  return (
    <div className="flex h-full flex-col bg-bg text-text-primary">
      <UpdateBanner />

      {mode === "home" && (
        <StarterHome onOpenSettings={() => setMode("settings")} />
      )}

      {mode === "settings" && <Settings onClose={() => setMode("home")} />}
    </div>
  );
}
