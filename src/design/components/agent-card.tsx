import Link from "next/link";
import { cx } from "./cx";
import { Mon } from "./mon";

/** Crest and name on one line. Without a page to go to, it is plain text. */
export function AgentChip({ slug, name, className }: { slug?: string; name: string; className?: string }) {
  if (!slug) return <span className={cx("inline-flex h-9 items-center text-small text-fg-muted", className)}>{name}</span>;
  return (
    <Link
      href={`/agents/${slug}`}
      className={cx("inline-flex h-9 items-center gap-2 rounded-control pr-2 text-small font-medium text-fg underline-offset-4 hover:underline", className)}
    >
      <Mon id={slug} className="size-6" />
      {name}
    </Link>
  );
}
