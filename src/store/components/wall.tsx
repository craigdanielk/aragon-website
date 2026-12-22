import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/design/components/cx";
import { Mon } from "@/design/components/mon";
import type { Item } from "../catalogue";
import { TOOLS } from "../tools";
import { ProjectPicture } from "./item-card";
import { Seal } from "./seal";
import { ToolMark } from "./tool-mark";

type Of<K extends Item["kind"]> = Extract<Item, { kind: K }>;
export interface WallNumber {
  value: number;
  label: string;
  href: string;
}

const tile = "group relative flex min-h-0 min-w-0 overflow-hidden bg-raised focus-visible:z-10 focus-visible:-outline-offset-4";

function Work({ item }: { item: Of<"project"> }) {
  return (
    <Link href={item.href} className={cx(tile, "aspect-square flex-col")}>
      <span className="min-h-0 flex-1 overflow-hidden border-b border-contour">
        <ProjectPicture project={item.project} sizes="(min-width: 1024px) 340px, 48vw" className="origin-top transition-transform duration-slow ease-out group-hover:scale-[1.03]" />
      </span>
      <span className="flex h-9 shrink-0 items-center justify-between gap-2 px-3 text-small font-medium sm:h-11 sm:px-4">
        <span className="truncate">{item.name}</span>
        {item.project.status === "live" && <Seal className="size-3.5" />}
      </span>
    </Link>
  );
}

function Small({ item }: { item: Of<"agent"> | Of<"tool"> }) {
  return (
    <Link href={item.href} aria-label={item.name} title={item.name} className={cx(tile, "items-center justify-center text-fg hover:bg-sunken")}>
      {item.kind === "agent" ? (
        <Mon id={item.id} className="w-1/2 transition-transform duration-slow ease-out group-hover:rotate-45" />
      ) : (
        <ToolMark id={item.tool} colour className="size-2/5 transition-transform duration-base ease-out group-hover:scale-110" />
      )}
    </Link>
  );
}

function Mixed({ wide, a, b, flip }: { wide: ReactNode; a: Of<"agent"> | Of<"tool">; b: Of<"agent"> | Of<"tool">; flip?: boolean }) {
  const pair = [<Small key="a" item={a} />, <Small key="b" item={b} />];
  return (
    <div className="grid aspect-square grid-cols-2 grid-rows-2 gap-px bg-contour [&>.wide]:col-span-2">
      {flip ? [...pair, wide] : [wide, ...pair]}
    </div>
  );
}

const Words = ({ post }: { post: Of<"post"> }) => (
  <Link key="wide" href={post.href} className={cx(tile, "wide flex-col justify-between p-3 hover:bg-sunken sm:p-5")}>
    <span className="line-clamp-3 text-small leading-tight font-semibold tracking-[-0.02em] sm:text-lead sm:leading-[1.2] lg:text-body xl:text-lead">{post.name}</span>
    <span className="text-meta text-fg-muted max-sm:hidden">{post.post.category ?? "Writing"}</span>
  </Link>
);

const Big = ({ number: n }: { number: WallNumber }) => (
  <Link key="wide" href={n.href} className={cx(tile, "wide items-end justify-between p-3 hover:bg-sunken sm:p-5")}>
    <span className="text-[3.5rem] leading-[0.8] font-semibold tracking-[-0.06em] tabular-nums sm:text-[5.5rem]">{n.value}</span>
    <span className="text-small text-fg-muted">{n.label}</span>
  </Link>
);

/**
 * Tiles hung edge to edge, sharing one ink line. Every block is the same square, either one
 * project or a wide tile over two small ones, so the wall is whole at two, three or four across.
 */
export function Wall({ projects, posts, agents, tools, numbers }: { projects: Of<"project">[]; posts: Of<"post">[]; agents: Of<"agent">[]; tools: Of<"tool">[]; numbers: WallNumber[] }) {
  const marked = tools.filter((t) => "icon" in TOOLS[t.tool]);
  const blocks: ReactNode[] = [];
  const small = (i: number) => (i % 2 ? marked[i % marked.length] : agents[i % agents.length]);
  projects.forEach((p, i) => {
    const wide = i % 2 === 0 ? <Big key="wide" number={numbers[(i / 2) % numbers.length]} /> : posts[(i - 1) / 2] ? <Words key="wide" post={posts[(i - 1) / 2]} /> : null;
    const work = <Work key={p.id} item={p} />;
    if (!wide) return void blocks.push(work);
    const mixed = <Mixed key={`m${i}`} wide={wide} a={small(i * 2)} b={small(i * 2 + 1)} flip={i % 4 > 1} />;
    // Swap the order every other pair of rows, so the blocks chequer at four across.
    blocks.push(...(Math.floor(i / 2) % 2 ? [mixed, work] : [work, mixed]));
  });
  return <div className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-contour bg-contour lg:grid-cols-4">{blocks}</div>;
}
