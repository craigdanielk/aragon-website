import Link from "next/link";
import { AgentArms, AgentPortrait } from "./agent-arms";
import { cx } from "./cx";

export interface AgentCardData {
  slug: string;
  name: string;
  role: string;
}

/** Portrait on its own colour, name and job underneath. */
export function AgentCard({ agent, note }: { agent: AgentCardData; note?: string }) {
  return (
    <Link href={`/agents/${agent.slug}`} data-agent={agent.slug} className="group grid content-start gap-3 rounded-panel">
      <span className="block overflow-hidden rounded-panel bg-agent-soft px-[14%] pt-[12%]">
        <AgentPortrait slug={agent.slug} className="w-full translate-y-2 transition-transform duration-base ease-out group-hover:translate-y-0" />
      </span>
      <span className="grid gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-semibold tracking-[0.01em] group-hover:underline decoration-agent decoration-2 underline-offset-4">{agent.name}</span>
          {note && <span className="text-meta text-fg-subtle">{note}</span>}
        </span>
        <span className="text-small text-fg-muted">{agent.role}</span>
      </span>
    </Link>
  );
}

/** Shield and name on one line. Without a page to go to, it is plain text. */
export function AgentChip({ slug, name, className }: { slug?: string; name: string; className?: string }) {
  if (!slug) return <span className={cx("inline-flex h-9 items-center text-small text-fg-muted", className)}>{name}</span>;
  return (
    <Link
      href={`/agents/${slug}`}
      data-agent={slug}
      className={cx("inline-flex h-9 items-center gap-2 rounded-control pr-2 text-small font-medium text-agent hover:underline underline-offset-4", className)}
    >
      <AgentArms slug={slug} className="h-7 w-auto" />
      {name}
    </Link>
  );
}
