import Link from "next/link";
import { cx } from "@/design/components/cx";
import { Mon } from "@/design/components/mon";
import { formatDate } from "@/design/components/post-card";
import type { Item } from "../catalogue";
import { statusLabel, type Project } from "../projects";
import { TOOLS, type Tool } from "../tools";
import { Print } from "./print";
import { Seal } from "./seal";
import { ToolMark, ToolRow } from "./tool-mark";

const sheet =
  "group relative grid h-full grid-rows-[auto_1fr] overflow-hidden rounded-panel border border-contour bg-raised transition-[translate,box-shadow] duration-base ease-out hover:-translate-y-1 hover:shadow-hover active:translate-y-0";
const picture = "relative block overflow-hidden border-b border-contour";
/** The card is one link: the name carries it and stretches over the sheet. */
const cover = "after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:-outline-offset-4 focus-visible:after:outline-2 focus-visible:after:outline-accent";

export function Status({ project, className }: { project: Project; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 text-meta text-fg-muted", className)}>
      {project.status === "live" && <Seal className="size-3.5" />}
      {statusLabel[project.status]}
    </span>
  );
}

/** The picture on a project's card. ARAGON has none, because it is the page you are on, so it shows its crest. */
export function ProjectPicture({ project, sizes, priority, className }: { project: Project; sizes: string; priority?: boolean; className?: string }) {
  if (project.shots[0]) return <Print shot={project.shots[0]} sizes={sizes} priority={priority} className={className} />;
  return (
    <span className={cx("grid aspect-4/5 w-full place-items-center bg-sunken", className)}>
      <Mon id="aragon" className="w-3/5" />
    </span>
  );
}

export interface ItemCardProps {
  item: Item;
  sizes?: string;
  priority?: boolean;
  level?: 2 | 3;
}

const WALL = "(min-width: 1360px) 320px, (min-width: 1024px) 24vw, (min-width: 640px) 45vw, 46vw";

export function ItemCard({ item, sizes = WALL, priority, level = 3 }: ItemCardProps) {
  const H = `h${level}` as "h2" | "h3";

  if (item.kind === "project") {
    const p = item.project;
    return (
      <article className={sheet}>
        <span className={picture}><ProjectPicture project={p} sizes={sizes} priority={priority} /></span>
        <div className="grid content-between gap-4 p-3 sm:p-4">
          <div className="grid gap-1">
            <H className="font-semibold tracking-[-0.02em]"><Link href={item.href} className={cover}>{item.name}</Link></H>
            <p className="text-small text-fg-muted">{item.line}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span className="max-sm:hidden"><ToolRow tools={p.tools} /></span>
            <span className="sm:hidden"><ToolRow tools={p.tools} max={3} /></span>
            <Status project={p} />
          </div>
        </div>
      </article>
    );
  }

  if (item.kind === "post") {
    const { post } = item;
    return (
      <article className={sheet}>
        <div className={cx(picture, "grid aspect-4/5 content-between bg-canvas p-4 sm:p-5")}>
          <H className="relative text-body leading-[1.2] font-semibold tracking-[-0.025em] text-pretty sm:text-title sm:leading-[1.15] lg:text-lead xl:text-title">
            <Link href={item.href} className="line-clamp-6">{item.name}</Link>
          </H>
          <span className="flex items-end justify-between gap-2">
            <span className="flex items-baseline gap-1.5">
              <span className="text-[3rem] leading-[0.8] font-semibold tracking-[-0.06em] tabular-nums sm:text-[4.5rem]">{parseInt(post.readingTime ?? "", 10) || 1}</span>
              <span className="text-small text-fg-muted">min</span>
            </span>
            {item.crest && <Mon id={item.crest} className="w-1/4" />}
          </span>
        </div>
        <div className="grid content-between gap-4 p-3 sm:p-4">
          <p className="line-clamp-2 text-small text-fg-muted">{item.line}</p>
          <p className="flex flex-wrap items-center justify-between gap-x-3 text-meta text-fg-muted">
            <span>{post.category ?? "Post"}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
        </div>
        <Link href={item.href} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10" />
      </article>
    );
  }

  if (item.kind === "agent") {
    return (
      <article className={sheet}>
        <span className={cx(picture, "grid aspect-square place-items-center bg-canvas")}>
          <Mon id={item.id} className="w-1/2 transition-transform duration-slow ease-out group-hover:rotate-45" />
        </span>
        <div className="grid content-start gap-1 p-3 sm:p-4">
          <H className="flex items-baseline justify-between gap-2 font-semibold tracking-[-0.01em]">
            <Link href={item.href} className={cx(cover, "min-w-0 break-words")}>{item.name}</Link>
            {item.agent.status !== "operational" && <span className="text-meta font-normal text-fg-subtle">{item.agent.status === "beta" ? "Beta" : "Not built"}</span>}
          </H>
          <p className="text-small text-fg-muted">{item.line}</p>
        </div>
      </article>
    );
  }

  const tool: Tool = TOOLS[item.tool];
  return (
    <article className={sheet}>
      <span className={cx(picture, "grid aspect-square place-items-center bg-canvas")}>
        {tool.icon || tool.file ? (
          <ToolMark id={item.tool} colour className="size-2/5 transition-transform duration-base ease-out group-hover:scale-110" />
        ) : (
          <span aria-hidden="true" className="px-2 text-center text-body font-semibold tracking-[-0.03em] sm:text-title">{tool.name}</span>
        )}
      </span>
      <div className="grid content-start gap-0.5 p-3 sm:p-4">
        <H className="text-small font-semibold tracking-[-0.01em]"><Link href={item.href} className={cover}>{item.name}</Link></H>
        <p className="text-meta text-fg-muted">{item.uses ? `Used in ${item.uses} ${item.uses === 1 ? "project" : "projects"}` : item.line}</p>
      </div>
    </article>
  );
}

const columns = {
  wall: "grid-cols-2 lg:grid-cols-4",
  three: "grid-cols-2 lg:grid-cols-3",
  small: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
};

export function ItemGrid({ items, columns: c = "wall", level, eager = 0 }: { items: Item[]; columns?: keyof typeof columns; level?: 2 | 3; eager?: number }) {
  return (
    <ul className={cx("grid gap-3 sm:gap-5", columns[c])}>
      {items.map((item, i) => (
        <li key={`${item.kind}-${item.id}`} className="min-w-0">
          <ItemCard item={item} level={level} priority={i < eager} />
        </li>
      ))}
    </ul>
  );
}
