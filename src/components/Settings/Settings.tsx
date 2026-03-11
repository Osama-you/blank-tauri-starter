import { useState } from "react";

import { AppearanceSection } from "./AppearanceSection";
import { UpdatesSection } from "./UpdatesSection";

type Section = "updates" | "appearance";

const NAV_ITEMS: { id: Section; label: string }[] = [
  { id: "updates", label: "Updates" },
  { id: "appearance", label: "Appearance" },
];

interface SettingsProps {
  onClose: () => void;
}

export function Settings({ onClose }: SettingsProps) {
  const [activeSection, setActiveSection] = useState<Section>("updates");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-border px-base py-sm">
        <button
          onClick={onClose}
          className="inline-flex h-[28px] items-center gap-[6px] rounded-btn border border-transparent px-sm text-snippet-meta text-text-secondary transition-colors hover:border-border hover:bg-surface hover:text-text-primary"
          aria-label="Back"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M9.78 3.22a.75.75 0 010 1.06L6.06 8l3.72 3.72a.75.75 0 11-1.06 1.06L4.47 8.53a.75.75 0 010-1.06l4.25-4.25a.75.75 0 011.06 0z"
              clipRule="evenodd"
            />
          </svg>
          <span>Back</span>
        </button>
        <h1 className="text-snippet-title text-text-primary">Settings</h1>
        <div className="w-[48px]" aria-hidden="true" />
      </div>

      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="Settings sections"
          className="flex w-[120px] shrink-0 flex-col border-r border-border py-sm"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              aria-current={activeSection === item.id ? "page" : undefined}
              className={`w-full px-base py-sm text-left text-snippet-body transition-colors ${
                activeSection === item.id
                  ? "bg-accent/10 font-medium text-accent"
                  : "text-text-secondary hover:bg-border/30 hover:text-text-primary"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="app-scrollbar min-w-0 flex-1 px-base py-base pb-lg">
          {activeSection === "updates" && <UpdatesSection />}
          {activeSection === "appearance" && <AppearanceSection />}
        </div>
      </div>
    </div>
  );
}
