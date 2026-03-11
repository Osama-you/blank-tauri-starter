import { useEffect, useRef, useState } from "react";

interface ToastProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
  onDismiss: () => void;
}

export function Toast({
  message,
  actionLabel,
  onAction,
  duration = 4000,
  onDismiss,
}: ToastProps) {
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);

  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const remainingRef = useRef(duration);
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (paused) return;
    startRef.current = Date.now();
    const id = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onDismissRef.current(), 150);
    }, remainingRef.current);
    return () => {
      clearTimeout(id);
      remainingRef.current -= Date.now() - startRef.current;
    };
  }, [paused]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[52px] left-1/2 z-50 -translate-x-1/2 animate-fade-in"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex items-center gap-md rounded-toast border border-transparent bg-text-primary px-base py-sm text-bg shadow-toast dark:border-border dark:bg-surface dark:text-text-primary">
        <span className="text-snippet-body">{message}</span>
        {actionLabel && onAction && (
          <button
            onClick={onAction}
            className="text-snippet-meta font-semibold text-accent transition-colors duration-75 hover:text-accent-hover"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
