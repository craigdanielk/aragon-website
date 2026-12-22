import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, Container, EmptyState, TextLink } from "@/design/components";
import { projectItems, toolItems } from "@/store/catalogue";
import { TOOLS, isTool, toolIds, type Tool } from "@/store/tools";
import { ItemGrid } from "@/store/components/item-card";
import { ToolMark } from "@/store/components/tool-mark";
import { studioSection } from "@/lib/aurelix/section";

interface Props {
  params: Promise<{ slug: string }>;
}

// Not dynamicParams = false: after a publish refreshes the site, that turns these pages into 404s.
export const generateStaticParams = () => toolIds.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isTool(slug)) return {};
  const name = TOOLS[slug].name;
  return { title: `Built with ${name}`, description: `Projects by Craig Kunte that use ${name}.`, alternates: { canonical: `/tools/${slug}` } };
}

export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  if (!isTool(slug)) notFound();
  const tool: Tool = TOOLS[slug];
  const items = projectItems.filter((i) => i.kind === "project" && i.project.tools.includes(slug));
  const neighbours = toolItems.filter((i) => i.line === tool.group && i.id !== slug).slice(0, 6);

  return (
    <Container className="pb-20 sm:pb-28">
      <header {...studioSection("intro")} className="flex flex-wrap items-center gap-6 pt-10 pb-8 sm:gap-8 sm:pt-16 sm:pb-10">
        {(tool.icon || tool.file) && (
          <span className="grid size-24 place-items-center rounded-panel border border-contour bg-raised sm:size-32">
            <ToolMark id={slug} colour className="size-1/2" />
          </span>
        )}
        <div className="grid gap-2">
          <TextLink href="/tools" variant="quiet" className="justify-self-start text-small">All tools</TextLink>
          <h1 className="text-heading sm:text-[3.5rem] sm:leading-none sm:tracking-[-0.05em]">{tool.name}</h1>
          <p className="text-fg-muted">
            {items.length ? `Used in ${items.length} of the ${projectItems.length} projects here.` : "In the kit, but none of the projects here list it."}
          </p>
        </div>
      </header>
      <div {...studioSection("projects")} className="border-t border-contour pt-6 sm:pt-8">
        {items.length ? (
          <ItemGrid items={items} level={2} eager={2} />
        ) : (
          <EmptyState title="No project to show yet" action={<ButtonLink href="/collections/all" variant="secondary">See the whole wall</ButtonLink>}>
            I use it, but not in a way that shaped one of the projects on this wall.
          </EmptyState>
        )}
      </div>
      {neighbours.length > 0 && (
        <section {...studioSection("more-tools")} className="mt-16 border-t border-contour pt-4 sm:mt-24">
          <h2 className="mb-5 text-lead font-semibold tracking-[-0.02em]">More in {tool.group}</h2>
          <ItemGrid items={neighbours} columns="small" />
        </section>
      )}
    </Container>
  );
}
