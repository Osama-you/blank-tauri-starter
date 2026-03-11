import { getVersion } from "@tauri-apps/api/app";
import { useCallback, useEffect, useState } from "react";

import { useSettingsStore } from "@/stores/settingsStore";
import { useUpdaterStore } from "@/stores/updaterStore";

export function UpdatesSection() {
  const autoCheckUpdates = useSettingsStore((s) => s.autoCheckUpdates);
  const setSetting = useSettingsStore((s) => s.setSetting);

  const updaterStatus = useUpdaterStore((s) => s.status);
  const updaterVersion = useUpdaterStore((s) => s.version);
  const updaterNotes = useUpdaterStore((s) => s.notes);
  const updaterProgress = useUpdaterStore((s) => s.progress);
  const updaterError = useUpdaterStore((s) => s.error);
  const checkForUpdate = useUpdaterStore((s) => s.checkForUpdate);
  const downloadAndInstall = useUpdaterStore((s) => s.downloadAndInstall);
  const restartApp = useUpdaterStore((s) => s.restartApp);
  const dismissUpdate = useUpdaterStore((s) => s.dismiss);

  const [manualUpdateMessage, setManualUpdateMessage] = useState<string | null>(
    null,
  );
  const [currentVersion, setCurrentVersion] = useState<string | null>(null);

  useEffect(() => {
    getVersion()
      .then((v) => setCurrentVersion(v))
      .catch(() => setCurrentVersion(null));
  }, []);

  const handleCheckForUpdates = useCallback(async () => {
    setManualUpdateMessage(null);
    const result = await checkForUpdate();
    if (result === "none")
      setManualUpdateMessage("You are already on the latest version.");
    if (result === "error")
      setManualUpdateMessage("Update check failed. See details below.");
  }, [checkForUpdate]);

  const handleDownloadAndInstall = useCallback(async () => {
    await downloadAndInstall();
  }, [downloadAndInstall]);

  const handleRestartForUpdate = useCallback(async () => {
    await restartApp();
  }, [restartApp]);

  return (
    <section className="space-y-base">
      <div className="space-y-md rounded-input border border-border bg-surface p-md">
        <div className="flex items-center justify-between gap-sm">
          <div>
            <h2 className="text-snippet-title text-text-primary">
              App updates
            </h2>
            <p className="mt-xs text-snippet-body text-text-secondary">
              Installed users can update in place without reinstalling.
            </p>
            {currentVersion && (
              <p className="mt-[4px] text-snippet-meta text-text-subtle">
                Current version: v{currentVersion}
              </p>
            )}
          </div>
          <button
            onClick={() => void handleCheckForUpdates()}
            disabled={
              updaterStatus === "checking" || updaterStatus === "downloading"
            }
            className="rounded-btn bg-accent px-md py-[5px] text-snippet-body font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
          >
            {updaterStatus === "checking" ? "Checking..." : "Check now"}
          </button>
        </div>

        <div>
          <label className="mb-[4px] block text-snippet-meta text-text-secondary">
            Automatic checks
          </label>
          <div className="flex gap-sm">
            <button
              onClick={() => void setSetting("auto_check_updates", "true")}
              aria-pressed={autoCheckUpdates}
              className={`flex-1 rounded-btn border px-md py-[5px] text-snippet-body transition-colors ${
                autoCheckUpdates
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-bg text-text-primary hover:bg-border/40"
              }`}
            >
              Enabled
            </button>
            <button
              onClick={() => void setSetting("auto_check_updates", "false")}
              aria-pressed={!autoCheckUpdates}
              className={`flex-1 rounded-btn border px-md py-[5px] text-snippet-body transition-colors ${
                !autoCheckUpdates
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-bg text-text-primary hover:bg-border/40"
              }`}
            >
              Disabled
            </button>
          </div>
        </div>

        {manualUpdateMessage && (
          <p className="text-snippet-body text-text-secondary">
            {manualUpdateMessage}
          </p>
        )}

        {updaterStatus === "available" && (
          <div className="space-y-sm rounded-btn border border-accent/30 bg-accent/10 p-sm">
            <p className="text-snippet-body text-text-primary">
              blank-tauri-starter <strong>v{updaterVersion}</strong> is
              available.
            </p>
            {updaterNotes && (
              <p className="whitespace-pre-wrap text-snippet-meta text-text-secondary">
                {updaterNotes}
              </p>
            )}
            <div className="flex gap-sm">
              <button
                onClick={() => void handleDownloadAndInstall()}
                className="rounded-btn bg-accent px-md py-[5px] text-snippet-body font-medium text-white transition-colors hover:bg-accent-hover"
              >
                Download and install
              </button>
              <button
                onClick={dismissUpdate}
                className="rounded-btn border border-border bg-bg px-md py-[5px] text-snippet-body text-text-primary transition-colors hover:bg-border/40"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {updaterStatus === "downloading" && (
          <div className="space-y-xs rounded-btn border border-border bg-bg p-sm">
            <p className="text-snippet-body text-text-primary">
              Downloading update ({updaterProgress}%)
            </p>
            <div className="h-[6px] w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all duration-200"
                style={{ width: `${updaterProgress}%` }}
              />
            </div>
          </div>
        )}

        {updaterStatus === "ready" && (
          <div className="flex items-center justify-between gap-sm rounded-btn border border-accent/30 bg-accent/10 p-sm">
            <p className="text-snippet-body text-text-primary">
              Update installed. Restart to finish.
            </p>
            <button
              onClick={() => void handleRestartForUpdate()}
              className="rounded-btn bg-accent px-md py-[5px] text-snippet-body font-medium text-white transition-colors hover:bg-accent-hover"
            >
              Restart now
            </button>
          </div>
        )}

        {updaterStatus === "error" && (
          <div className="space-y-xs rounded-btn border border-danger/40 bg-danger/10 p-sm">
            <p className="text-snippet-body text-danger">
              {updaterError || "Updater failed. Please try again."}
            </p>
            <button
              onClick={() => void handleCheckForUpdates()}
              className="rounded-btn border border-danger/40 bg-bg px-md py-[5px] text-snippet-body text-danger transition-colors hover:bg-danger/10"
            >
              Retry check
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
