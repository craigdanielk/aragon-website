import Link from "next/link";
import { AgentPortrait, cx } from "@/design/components";
import type { Agent } from "@/lib/agents";

/** How many of each row fit at phone, tablet and desktop widths. */
const FRONT = [4, 7, 10];
const BACK = [3, 6, 9];

const show = (i: number, [phone, tablet]: number[]) =>
  i < phone ? "" : i < tablet ? "max-sm:hidden" : "max-lg:hidden";

function Row({ agents, limits, back }: { agents: Agent[]; limits: number[]; back?: boolean }) {
  return (
    <ul className={cx("mx-auto flex justify-center", back ? "relative z-0 -mb-[13%] px-[5%] sm:-mb-[8%] lg:-mb-[5.5%]" : "relative z-10")}>
      {agents.slice(0, limits[2]).map((agent, i) => (
        <li
          key={agent.slug}
          className={cx("min-w-0 flex-1 animate-rise", show(i, limits))}
          style={{ animationDelay: `${(back ? 0 : 140) + Math.abs(i - agents.length / 2) * 28}ms` }}
        >
          <Link
            href={`/agents/${agent.slug}`}
            aria-label={`${agent.name}, ${agent.role}`}
            title={agent.name}
            className="-mx-[3%] block rounded-t-panel transition-transform duration-base ease-out hover:-translate-y-2 focus-visible:-translate-y-2 focus-visible:outline-on-signal"
          >
            <AgentPortrait slug={agent.slug} className="w-full" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The whole crew, posed like a team photo. Every figure links to its page. */
export function CrewLineup({ agents }: { agents: Agent[] }) {
  return (
    <div className="overflow-hidden bg-signal pt-8 sm:pt-12">
      <div className="mx-auto max-w-[90rem] px-2 sm:px-6">
        <Row agents={agents.slice(FRONT[2])} limits={BACK} back />
        <Row agents={agents.slice(0, FRONT[2])} limits={FRONT} />
      </div>
    </div>
  );
}
