import { getName, getVersion } from "@tauri-apps/api/app";
import { type ReactNode, useEffect, useMemo, useState } from "react";

import { Toast } from "@/components/Shared/Toast";
import { commands } from "@/lib/commands";
import { platform } from "@/lib/platform";

interface StarterHomeProps {
  onOpenSettings: () => void;
}

const FIRST_PUSH_COMMANDS = [
  "pnpm install",
  "pnpm test",
  "pnpm build",
  "cargo test --manifest-path src-tauri/Cargo.toml",
  "cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings",
  "git status",
];

const NEXT_STEPS = [
  "Replace temporary branding with your real app name, bundle ID, and repo.",
  "Swap the generated logo and icons for your own visual identity.",
  "Add your first real feature through Tauri command -> store -> component.",
];

const STARTER_FEATURES = [
  "Tauri v2 shell with React 19 and TypeScript.",
  "Theme and accent settings persisted in SQLite.",
  "Updater flow with release workflow scaffolding already wired in.",
];

export function StarterHome({ onOpenSettings }: StarterHomeProps) {
  const [appName, setAppName] = useState("blank-tauri-starter");
  const [version, setVersion] = useState("0.1.0");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    void getName()
      .then(setAppName)
      .catch(() => undefined);
    void getVersion()
      .then(setVersion)
      .catch(() => undefined);
  }, []);

  const commandBlock = useMemo(() => FIRST_PUSH_COMMANDS.join("\n"), []);

  const handleCopyChecklist = async () => {
    try {
      await commands.copyText(commandBlock);
      setToastMessage("First-push checklist copied.");
    } catch {
      setToastMessage(
        "Copy failed. You can still run the checklist from the screen.",
      );
    }
  };

  return (
    <>
      <div className="app-scrollbar flex-1">
        <div className="relative overflow-hidden border-b border-border bg-[radial-gradient(circle_at_top_left,_hsl(var(--color-accent)/0.22),_transparent_32%),linear-gradient(180deg,_hsl(var(--color-bg)),_hsl(var(--color-surface)/0.75))]">
          <div
            className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="absolute left-12 top-10 h-24 w-24 rounded-full bg-accent-2/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex max-w-5xl flex-col gap-lg px-lg py-xl">
            <div className="flex items-start justify-between gap-base">
              <div className="flex items-center gap-base">
                <img
                  src="/images/logo.svg"
                  alt={`${appName} logo`}
                  className="h-14 w-14 rounded-[18px] border border-white/40 bg-white/70 object-cover shadow-window"
                />
                <div className="space-y-xs">
                  <div className="inline-flex items-center gap-xs rounded-full border border-accent/20 bg-accent/10 px-sm py-[3px] text-snippet-meta uppercase tracking-[0.18em] text-accent">
                    Desktop starter
                  </div>
                  <h1 className="text-[32px] font-semibold leading-none tracking-[-0.04em] text-text-primary">
                    {appName}
                  </h1>
                  <p className="max-w-[560px] text-[14px] leading-6 text-text-secondary">
                    A neutral, production-leaning Tauri base you can push today
                    and reshape into your real product next.
                  </p>
                </div>
              </div>

              <button
                onClick={onOpenSettings}
                className="inline-flex h-[38px] items-center gap-sm rounded-btn border border-border bg-bg/70 px-md text-snippet-body font-medium text-text-primary backdrop-blur transition-colors hover:bg-surface"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492zM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0z" />
                  <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319z" />
                </svg>
                Settings
              </button>
            </div>

            <div className="grid gap-sm md:grid-cols-3">
              <StatusCard
                label="Version"
                value={`v${version}`}
                hint="Desktop shell ready"
              />
              <StatusCard
                label="Stack"
                value="Tauri + React"
                hint="TypeScript and Tailwind included"
              />
              <StatusCard
                label="Workflow"
                value="Push-ready"
                hint="CI and release flows cleaned up"
              />
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-5xl gap-base px-lg py-lg md:grid-cols-[1.45fr_0.95fr]">
          <section className="space-y-base">
            <Panel
              eyebrow="First push"
              title="Run this checklist before you publish"
              action={
                <button
                  onClick={() => void handleCopyChecklist()}
                  className="rounded-btn border border-border bg-bg px-md py-[6px] text-snippet-body font-medium text-text-primary transition-colors hover:bg-surface"
                >
                  Copy commands
                </button>
              }
            >
              <div className="rounded-window border border-border bg-bg/70 p-base">
                <pre className="whitespace-pre-wrap font-mono text-[12px] leading-6 text-text-secondary">
                  {commandBlock}
                </pre>
              </div>
            </Panel>

            <Panel eyebrow="Starter value" title="What is already wired in">
              <ul className="grid gap-sm">
                {STARTER_FEATURES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-sm rounded-window border border-border bg-surface/70 p-base"
                  >
                    <span
                      className="mt-[5px] h-2 w-2 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                    <span className="text-[13px] leading-6 text-text-secondary">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </section>

          <section className="space-y-base">
            <Panel
              eyebrow="Replace next"
              title="Turn the starter into your app"
            >
              <div className="space-y-sm">
                {NEXT_STEPS.map((item, index) => (
                  <div
                    key={item}
                    className="rounded-window border border-border bg-surface/70 p-base"
                  >
                    <div className="mb-xs text-snippet-meta uppercase tracking-[0.18em] text-text-subtle">
                      Step {index + 1}
                    </div>
                    <p className="text-[13px] leading-6 text-text-secondary">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel
              eyebrow="Usage"
              title={`Keyboard labels follow ${platform.modKey}`}
            >
              <p className="text-[13px] leading-6 text-text-secondary">
                Platform-aware labels are still available in the starter, so if
                you add shortcuts later they will display the right modifier key
                on macOS and Windows.
              </p>
            </Panel>
          </section>
        </div>
      </div>

      {toastMessage && (
        <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
      )}
    </>
  );
}

function Panel({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-window border border-border bg-[linear-gradient(180deg,_hsl(var(--color-bg)),_hsl(var(--color-surface)/0.65))] p-base shadow-window">
      <div className="mb-base flex items-start justify-between gap-sm">
        <div>
          <div className="text-snippet-meta uppercase tracking-[0.18em] text-text-subtle">
            {eyebrow}
          </div>
          <h2 className="mt-xs text-[18px] font-semibold tracking-[-0.03em] text-text-primary">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function StatusCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-window border border-border bg-bg/75 p-base backdrop-blur">
      <div className="text-snippet-meta uppercase tracking-[0.18em] text-text-subtle">
        {label}
      </div>
      <div className="mt-sm text-[20px] font-semibold tracking-[-0.04em] text-text-primary">
        {value}
      </div>
      <div className="mt-xs text-snippet-body text-text-secondary">{hint}</div>
    </div>
  );
}
