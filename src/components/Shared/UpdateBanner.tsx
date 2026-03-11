import { useEffect } from "react";

import { useSettingsStore } from "@/stores/settingsStore";
import { useUpdaterStore } from "@/stores/updaterStore";

export function UpdateBanner() {
  const status = useUpdaterStore((s) => s.status);
  const version = useUpdaterStore((s) => s.version);
  const progress = useUpdaterStore((s) => s.progress);
  const checkForUpdate = useUpdaterStore((s) => s.checkForUpdate);
  const downloadAndInstall = useUpdaterStore((s) => s.downloadAndInstall);
  const restartApp = useUpdaterStore((s) => s.restartApp);
  const dismiss = useUpdaterStore((s) => s.dismiss);
  const autoCheckUpdates = useSettingsStore((s) => s.autoCheckUpdates);
  const loaded = useSettingsStore((s) => s.loaded);

  useEffect(() => {
    if (loaded && autoCheckUpdates) {
      void checkForUpdate();
    }
  }, [loaded, autoCheckUpdates, checkForUpdate]);

  if (status === "idle" || status === "checking") return null;

  if (status === "error") return null;

  return (
    <div className="mx-md mt-sm flex animate-slide-up items-center justify-between rounded-input border border-accent/20 bg-accent/10 px-md py-sm">
      {status === "available" && (
        <>
          <span className="text-snippet-body text-text-primary">
            blank-tauri-starter <strong>v{version}</strong> available.
          </span>
          <div className="flex items-center gap-sm">
            <button
              onClick={downloadAndInstall}
              className="text-snippet-meta font-semibold text-accent transition-colors duration-75 hover:text-accent-hover"
            >
              Update now
            </button>
            <button
              onClick={dismiss}
              className="text-snippet-meta text-text-subtle transition-colors duration-75 hover:text-text-secondary"
            >
              Later
            </button>
          </div>
        </>
      )}

      {status === "downloading" && (
        <>
          <span className="text-snippet-body text-text-primary">
            Downloading update...
          </span>
          <div className="flex items-center gap-sm">
            <div className="h-[4px] w-[100px] overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-snippet-meta text-text-secondary">
              {progress}%
            </span>
          </div>
        </>
      )}

      {status === "ready" && (
        <>
          <span className="text-snippet-body text-text-primary">
            Update ready.
          </span>
          <div className="flex items-center gap-sm">
            <button
              onClick={restartApp}
              className="text-snippet-meta font-semibold text-accent transition-colors duration-75 hover:text-accent-hover"
            >
              Restart now
            </button>
            <button
              onClick={dismiss}
              className="text-snippet-meta text-text-subtle transition-colors duration-75 hover:text-text-secondary"
            >
              Later
            </button>
          </div>
        </>
      )}
    </div>
  );
}
