"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "./cx";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  /** Buttons, main action last. */
  actions?: ReactNode;
  size?: "sm" | "md" | "lg";
  /** Set false when a stray click would lose work. Escape still closes. */
  closeOnBackdrop?: boolean;
}

const sizes = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };

/** Built on the native dialog element, which traps focus, handles Escape and returns focus on close. */
export function Dialog({ open, onClose, title, description, children, actions, size = "sm", closeOnBackdrop = true }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      onClose={onClose}
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose();
      }}
      className={cx(
        "m-auto w-[calc(100%-2rem)] rounded-frame bg-overlay text-fg shadow-overlay border border-contour backdrop:bg-scrim",
        "open:animate-toast",
        sizes[size],
      )}
    >
      <div className="grid gap-5 p-6">
        <div className="grid gap-1">
          <h2 id={`${id}-title`} className="text-lead font-semibold">
            {title}
          </h2>
          {description && (
            <p id={`${id}-desc`} className="text-small text-fg-muted">
              {description}
            </p>
          )}
        </div>
        {children}
        {actions && <div className="flex flex-wrap justify-end gap-2">{actions}</div>}
      </div>
    </dialog>
  );
}
