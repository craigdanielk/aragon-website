import Link from "next/link";
import { ButtonLink, Container, Mon, TextLink } from "@/design/components";
import { cx } from "@/design/components/cx";
import { agentItems, getPostItems, projectItems, toolItems, type Item } from "@/store/catalogue";
import { collections } from "@/store/collections";
import { getProject } from "@/store/projects";
import { TOOLS, type Tool } from "@/store/tools";
import { ItemGrid } from "@/store/components/item-card";
import { Print } from "@/store/components/print";
import { ToolMark } from "@/store/components/tool-mark";
import { Wall } from "@/store/components/wall";
import { studioSection } from "@/lib/aurelix/section";

// Publishing refreshes pages at once; this is the safety net.
export const revalidate = 300;

type Of<K extends Item["kind"]> = Extract<Item, { kind: K }>;
const pick = (ids: string[]) => ids.flatMap((id) => projectItems.filter((i): i is Of<"project"> => i.kind === "project" && i.id === id));

const HERO = ["thuris", "champion-grip", "signal-engine"];
const FEATURED = ["xago", "fireforge", "regenic", "primids"];
const ON_THE_WALL = ["optaeo", "trend", "north-star", "aurelix-audit", "cinema", "x402", "aurelix", "reading-companion"];

function HeroPrint({ id, sizes, priority, className }: { id: string; sizes: string; priority?: boolean; className?: string }) {
  const p = getProject(id)!;
  return (
    <Link href={`/products/${id}`} className={cx("group grid content-start gap-2", className)}>
      <span className="block overflow-hidden rounded-panel border border-contour bg-raised transition-[translate,box-shadow] duration-base ease-out group-hover:-translate-y-1 group-hover:shadow-hover">
        <Print shot={p.shots[0]} sizes={sizes} priority={priority} />
      </span>
      <span className="text-small font-medium underline-offset-4 group-hover:underline">{p.name}</span>
    </Link>
  );
}

export default async function Home() {
  const posts = await getPostItems();
  const counts = new Map([...projectItems, ...posts, ...agentItems, ...toolItems].reduce((m, i) => m.set(i.collection, (m.get(i.collection) ?? 0) + 1), new Map<string, number>()));
  const marks = toolItems.filter((i): i is Of<"tool"> => i.kind === "tool" && Boolean((TOOLS[i.tool] as Tool).icon) && i.uses > 0).slice(0, 14);

  return (
    <>
      <Container {...studioSection("intro")} className="grid gap-x-16 gap-y-10 pt-8 pb-14 sm:pt-14 sm:pb-20 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:pt-12">
        <div className="grid justify-items-start gap-6">
          <h1 className="text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.055em] sm:text-display">Everything I build, on one wall.</h1>
          <p className="max-w-[40ch] text-lead text-fg-muted text-pretty">
            I am Craig Kunte. I make websites, products and the agent systems that help build them.
          </p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/collections/all" size="lg">Browse the work</ButtonLink>
            <ButtonLink href="/consultation" size="lg" variant="secondary">Work with me</ButtonLink>
          </div>
        </div>
        <div className="grid grid-cols-[1.62fr_1fr] gap-3 sm:grid-cols-[2.16fr_1fr] sm:gap-5">
          <HeroPrint id={HERO[0]} priority sizes="(min-width: 1360px) 460px, (min-width: 1024px) 34vw, 62vw" className="row-span-2" />
          <HeroPrint id={HERO[1]} priority sizes="(min-width: 1360px) 212px, (min-width: 1024px) 16vw, 34vw" />
          <HeroPrint id={HERO[2]} priority sizes="(min-width: 1360px) 212px, (min-width: 1024px) 16vw, 34vw" className="max-sm:hidden" />
        </div>
      </Container>

      <section {...studioSection("built-with")} aria-labelledby="built-with" className="border-t border-contour">
        <Container className="grid gap-x-16 gap-y-8 py-7 sm:py-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <h2 id="built-with" className="text-lead font-semibold tracking-[-0.02em]">
            <Link href="/tools" className="underline-offset-4 hover:underline">Built with</Link>
          </h2>
          <ul className="grid grid-cols-7 items-center gap-x-4 gap-y-6 lg:grid-cols-14">
            {marks.map((t) => (
              <li key={t.id} className="grid place-items-center">
                <Link href={t.href} title={t.name} className="rounded-control p-1 transition-opacity duration-quick hover:opacity-60">
                  <ToolMark id={t.tool} label className="size-7" />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section {...studioSection("collections")} aria-labelledby="collections" className="border-t border-contour">
        <Container className="py-12 sm:py-16">
          <h2 id="collections" className="sr-only">Collections</h2>
          <ul className="grid grid-cols-4 gap-x-3 gap-y-8 lg:grid-cols-7">
            {collections.map((c) => (
              <li key={c.id}>
                <Link href={c.href} className="group grid justify-items-center gap-3 rounded-panel text-center">
                  <Mon id={c.crest} className="w-14 transition-transform duration-slow ease-out group-hover:rotate-45 sm:w-24" />
                  <span className="grid">
                    <span className="text-small font-medium underline-offset-4 group-hover:underline">{c.name}</span>
                    <span className="text-meta text-fg-muted tabular-nums">{counts.get(c.id)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container {...studioSection("out-in-the-world")} className="pb-16 sm:pb-24">
        <div className="mb-6 flex items-end justify-between gap-6">
          <h2 className="text-title sm:text-heading">Out in the world</h2>
          <TextLink href="/collections/clients" variant="standalone" className="text-small whitespace-nowrap">All client builds</TextLink>
        </div>
        <ItemGrid items={pick(FEATURED)} />
      </Container>

      <Container {...studioSection("the-wall")} className="pb-16 sm:pb-24">
        <div className="mb-6 grid gap-3 sm:flex sm:items-end sm:justify-between">
          <h2 className="text-title sm:text-heading">The wall</h2>
          <p className="max-w-[44ch] text-small text-fg-muted">Projects, posts, agents and tools, hung together because that is how they get made.</p>
        </div>
        <Wall
          projects={pick(ON_THE_WALL)}
          posts={posts.slice(4, 8)}
          agents={agentItems.filter((i): i is Of<"agent"> => i.kind === "agent")}
          tools={toolItems.filter((i): i is Of<"tool"> => i.kind === "tool")}
          numbers={[
            { value: projectItems.length, label: "Projects", href: "/collections/all?type=project" },
            { value: posts.length, label: "Posts", href: "/blog" },
            { value: agentItems.length, label: "Agents", href: "/agents" },
            { value: toolItems.length, label: "Tools", href: "/tools" },
          ]}
        />
      </Container>

      {posts.length > 0 && (
        <Container {...studioSection("latest-writing")} className="pb-16 sm:pb-24">
          <div className="mb-6 flex items-end justify-between gap-6">
            <h2 className="text-title sm:text-heading">New writing</h2>
            <TextLink href="/blog" variant="standalone" className="text-small whitespace-nowrap">All {posts.length} posts</TextLink>
          </div>
          <ItemGrid items={posts.slice(0, 4)} />
        </Container>
      )}

      <section {...studioSection("work-with-me")} className="border-t border-contour">
        <Container className="grid justify-items-start gap-x-16 gap-y-6 py-16 sm:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 className="max-w-[18ch] text-heading sm:text-[3.5rem] sm:leading-none sm:tracking-[-0.05em]">Want one of these for your own work?</h2>
          <div className="grid justify-items-start gap-5">
            <p className="max-w-[42ch] text-fg-muted">Tell me what is slowing you down. If agents are the wrong answer I will say so, which saves us both some time.</p>
            <ButtonLink href="/consultation" size="lg">Work with me</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
