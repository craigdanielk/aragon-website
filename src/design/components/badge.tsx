import type { ReactNode } from "react";
import { cx } from "./cx";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "agent";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-sunken text-fg-muted",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
  agent: "bg-agent-soft text-agent",
};

/** A short label on a thing: a category, or a state somebody has to act on. */
export function Badge({ tone = "neutral", className, children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center rounded-control px-2 py-0.5 text-meta font-medium whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}

export type StatusState = "idle" | "active" | "success" | "warning" | "danger";

const dots: Record<StatusState, string> = {
  idle: "bg-fg-subtle",
  active: "bg-info animate-pulse",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** Dot plus one word. Only `active` moves, because only `active` is changing. */
export function Status({ state, children, className }: { state: StatusState; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2 text-small text-fg", className)}>
      <span className={cx("size-2 rounded-full", dots[state])} aria-hidden="true" />
      {children}
    </span>
  );
}
