import type { ReactNode } from "react";
import { cx } from "./cx";
import { Spinner } from "./button";

interface StateProps {
  title: string;
  children?: ReactNode;
  /** What to do next. */
  action?: ReactNode;
  className?: string;
}

/** Nothing to show, and that is fine. Say why, then offer a way on. */
export function EmptyState({ title, children, action, className }: StateProps) {
  return (
    <div className={cx("grid content-start justify-items-start gap-3 rounded-panel border border-dashed border-line-strong p-6 sm:p-8", className)}>
      <p className="text-lead font-semibold text-fg">{title}</p>
      {children && <div className="max-w-[60ch] text-fg-muted">{children}</div>}
      {action}
    </div>
  );
}

/** Something broke. Say what happened and what the reader can do. */
export function ErrorState({ title, children, action, className }: StateProps) {
  return (
    <div role="alert" className={cx("grid content-start justify-items-start gap-2 rounded-panel bg-danger-soft p-4 sm:p-5", className)}>
      <p className="font-semibold text-danger">{title}</p>
      {children && <div className="text-small text-fg">{children}</div>}
      {action}
    </div>
  );
}

export function LoadingState({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cx("flex items-center gap-3 py-8 text-fg-muted", className)}>
      <Spinner />
      {label}
    </div>
  );
}

/** Holds the space while content loads, so the page does not jump. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx("block animate-pulse rounded-control bg-line", className)} />;
}
