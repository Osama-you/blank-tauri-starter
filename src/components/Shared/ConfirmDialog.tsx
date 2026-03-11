import { useId, useRef } from "react";

import { useFocusTrap } from "@/lib/useFocusTrap";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  danger,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(dialogRef);

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-[1px] dark:bg-black/60"
        aria-hidden="true"
        onClick={onCancel}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative min-w-[280px] animate-scale-in rounded-modal bg-bg p-base shadow-window"
      >
        <h3 id={titleId} className="mb-xs text-editor-title text-text-primary">
          {title}
        </h3>
        <p className="mb-base text-snippet-body text-text-secondary">
          {message}
        </p>
        <div className="flex justify-end gap-sm">
          <button
            onClick={onCancel}
            className="h-[32px] rounded-btn bg-accent px-base text-snippet-body font-medium text-white transition-colors hover:bg-accent-hover"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`h-[32px] rounded-btn px-base text-snippet-body transition-colors ${
              danger
                ? "border border-danger/20 bg-danger/10 text-danger hover:bg-danger/20"
                : "border border-border bg-surface text-text-secondary hover:bg-border"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
