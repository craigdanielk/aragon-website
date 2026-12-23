import Link from "next/link";
import { cx } from "./cx";
import { Mon } from "./mon";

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
      <time dateTime={post.date} >{formatDate(post.date)}</time>
      {post.category && <span>{post.category}</span>}
      {post.readingTime && <span>{post.readingTime}</span>}
      {post.agent && (
        <span className="inline-flex items-center gap-1.5 font-medium text-fg">
          <Mon id={post.agent.slug} className="size-5" />
          {post.agent.name}
        </span>
      )}
    </p>
  );
}

/** One post on one line of a list. In a grid, use the store's ItemCard. */
export function PostCard({ post, headingLevel = 3 }: { post: PostCardData; headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as "h2" | "h3";
  return (
    <article className="group relative grid gap-1.5 py-5">
      <Heading className="text-lead leading-snug font-semibold tracking-[-0.02em]">
        <Link
          href={post.href}
          className="underline-offset-4 after:absolute after:inset-0 after:rounded-panel group-hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent"
        >
          {post.title}
        </Link>
      </Heading>
      {post.excerpt && <p className="line-clamp-2 max-w-[72ch] text-body text-fg-muted">{post.excerpt}</p>}
      <PostMetaLine post={post} className="mt-1" />
    </article>
  );
}
