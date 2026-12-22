import Link from "next/link";
import { AgentArms } from "./agent-arms";
import { cx } from "./cx";

export interface PostCardData {
  href: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  excerpt?: string;
  category?: string;
  readingTime?: string;
  agent?: { slug: string; name: string };
}

/** Formats in UTC, so a date never slips a day in the reader's time zone. */
export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function PostMetaLine({ post, className }: { post: Omit<PostCardData, "href" | "title">; className?: string }) {
  return (
    <p className={cx("flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-fg-subtle", className)}>
      <time dateTime={post.date} className="font-mono text-meta">{formatDate(post.date)}</time>
      {post.category && <span>{post.category}</span>}
      {post.readingTime && <span>{post.readingTime}</span>}
      {post.agent && (
        <span data-agent={post.agent.slug} className="inline-flex items-center gap-1.5 font-medium text-agent">
          <AgentArms slug={post.agent.slug} className="h-5 w-auto" />
          {post.agent.name}
        </span>
      )}
    </p>
  );
}

/** `row` for lists, `lead` for the one post that opens a page. */
export function PostCard({ post, variant = "row", headingLevel = 3 }: { post: PostCardData; variant?: "row" | "lead"; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  const lead = variant === "lead";
  return (
    <article className={cx("group relative", lead ? "grid content-start gap-4" : "grid gap-1.5 py-5")}>
      <Heading className={cx(lead ? "text-[1.75rem] leading-[1.12] font-[660] tracking-[-0.022em] sm:text-heading" : "text-lead leading-snug font-semibold tracking-[-0.01em]")}>
        <Link
          href={post.href}
          className="decoration-accent decoration-2 underline-offset-4 after:absolute after:inset-0 after:rounded-panel group-hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
        >
          {post.title}
        </Link>
      </Heading>
      {post.excerpt && (
        <p className={cx("text-fg-muted", lead ? "max-w-[52ch] font-serif text-lead" : "max-w-[72ch] text-body line-clamp-2")}>{post.excerpt}</p>
      )}
      <PostMetaLine post={post} className={lead ? undefined : "mt-1"} />
    </article>
  );
}
