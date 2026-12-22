import type { ReactNode } from "react";
import { Badge, Card, ErrorState, cx, type BadgeTone } from "@/design/components";
import type { PostStatus } from "@/lib/aragon/admin-db";

/** What the desk adds to the design system. */

/** Tells the person what just happened, or what to know before going on. */
export function Notice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p role="status" className={cx("rounded-panel bg-info-soft p-4 text-small text-fg", className)}>
      {children}
    </p>
  );
}

/** A refusal. The message already says what to do next. */
export function Refusal({ message }: { message: string }) {
  return <ErrorState title={message} />;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card as="section" className="max-sm:p-4">
      <h2 className="mb-4 text-lead font-semibold">{title}</h2>
      {children}
    </Card>
  );
}

const STATUS: Record<PostStatus, { label: string; tone: BadgeTone }> = {
  draft: { label: "Draft", tone: "neutral" },
  in_review: { label: "In review", tone: "warning" },
  approved: { label: "Approved", tone: "info" },
  published: { label: "Published", tone: "success" },
  archived: { label: "Archived", tone: "neutral" },
};

export function PostStatusBadge({ status }: { status: PostStatus }) {
  return <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>;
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
