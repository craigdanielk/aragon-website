import type { ComponentProps, ReactNode } from "react";
import type { PostStatus } from "@/lib/aragon/admin-db";

// Small on purpose: these get swapped for the site's component library later.
export const inputClass =
  "w-full rounded-md dark:[color-scheme:dark] border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-2 focus:outline-offset-1 focus:outline-[var(--accent-blue-hover)]";

const BUTTON = {
  primary: "bg-[var(--accent-blue)] text-white hover:bg-[var(--accent-blue-hover)]",
  plain: "border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--foreground)] hover:border-current",
  danger: "border border-red-700 text-red-700 dark:border-red-400 dark:text-red-400 hover:bg-red-500/10",
};
export const buttonClass = (kind: keyof typeof BUTTON = "plain") =>
  `inline-flex min-h-10 cursor-pointer items-center justify-center rounded-md px-4 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-blue-hover)] ${BUTTON[kind]}`;

export function Button({ kind, className = "", ...props }: ComponentProps<"button"> & { kind?: keyof typeof BUTTON }) {
  return <button {...props} className={`${buttonClass(kind)} ${className}`} />;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs opacity-70">{hint}</span>}
    </label>
  );
}

export function Notice({ kind = "info", children }: { kind?: "info" | "error"; children: ReactNode }) {
  const tone = kind === "error" ? "border-red-600 bg-red-500/10" : "border-[var(--accent-blue-hover)] bg-blue-500/10";
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-md border-l-4 px-4 py-3 text-sm ${tone}`}>
      {children}
    </p>
  );
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export const STATUS_LABEL: Record<PostStatus, string> = {
  draft: "Draft",
  in_review: "In review",
  approved: "Approved",
  published: "Published",
  archived: "Archived",
};
const STATUS_TONE: Record<PostStatus, string> = {
  draft: "border-neutral-500",
  in_review: "border-amber-500 bg-amber-500/15",
  approved: "border-blue-500 bg-blue-500/15",
  published: "border-green-600 bg-green-500/15",
  archived: "border-neutral-500 opacity-70",
};

export function Status({ status }: { status: PostStatus }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded border px-2 py-0.5 text-xs ${STATUS_TONE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

/** The same time for everyone, whichever machine renders it. */
export function When({ at }: { at: string }) {
  const date = new Date(at);
  return (
    <time dateTime={at} className="whitespace-nowrap">
      {date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC
    </time>
  );
}
