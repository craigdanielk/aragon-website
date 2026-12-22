import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ButtonLink, Container, EmptyState } from "@/design/components";
import { agentItems, getPostItems, projectItems, type Item } from "@/store/catalogue";
import { getCollection } from "@/store/collections";
import { SORTS, applyFilters, filterOptions, parseFilters } from "@/store/filter";
import { CollectionHeader } from "@/store/components/collection-header";
import { FilterBar } from "@/store/components/filter-bar";
import { ItemGrid } from "@/store/components/item-card";
import { studioSection } from "@/lib/aurelix/section";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const ALL = { id: "all", name: "The whole wall", line: "Every build, every post and every agent, in one place.", crest: "all" };

async function load(slug: string): Promise<{ meta: typeof ALL; items: Item[] } | null> {
  if (slug === "all") return { meta: ALL, items: [...projectItems, ...(await getPostItems()), ...agentItems] };
  const meta = getCollection(slug);
  return meta ? { meta, items: projectItems.filter((i) => i.collection === slug) } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = slug === "all" ? ALL : getCollection(slug);
  // One address per collection for search engines, whatever filters are on.
  return c ? { title: c.name, description: c.line, alternates: { canonical: `/collections/${slug}` } } : {};
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const known = getCollection(slug);
  // Writing, agents and tools have had their own addresses from the start.
  if (known && !known.href.startsWith("/collections/")) permanentRedirect(known.href);
  const data = await load(slug);
  if (!data) notFound();

  const filters = parseFilters(await searchParams);
  const options = filterOptions(data.items);
  const items = applyFilters(data.items, filters);
  const hasDates = data.items.some((i) => i.kind === "post");

  return (
    <Container className="pb-20 sm:pb-28">
      <CollectionHeader crest={data.meta.crest} name={data.meta.name} line={data.meta.line} />
      <FilterBar
        summary={items.length === data.items.length ? `${items.length} pieces` : `${items.length} of ${data.items.length} pieces`}
        groups={[
          ...(options.type.length > 1 ? [{ name: "type", label: "Type", any: "All types", value: filters.type ?? "", options: options.type }] : []),
          { name: "tool", label: "Tool", any: "Any tool", value: filters.tool ?? "", options: options.tool },
          ...(options.status.length > 1 ? [{ name: "status", label: "Status", any: "Any status", value: filters.status ?? "", options: options.status }] : []),
          {
            name: "sort", label: "Sort", any: SORTS.featured, value: filters.sort === "featured" ? "" : filters.sort,
            options: (Object.keys(SORTS) as (keyof typeof SORTS)[]).filter((s) => s !== "featured" && (s !== "newest" || hasDates)).map((s) => ({ value: s, label: SORTS[s] })),
          },
        ]}
      />
      <div {...studioSection("pieces")} className="mt-6 sm:mt-8">
        {items.length ? (
          <ItemGrid items={items} level={2} columns={slug === "all" ? "wall" : "three"} eager={3} />
        ) : (
          <EmptyState title="Nothing matches all of that" action={<ButtonLink href={`/collections/${slug}`} variant="secondary">Show everything</ButtonLink>}>
            Take one of the filters off and try again.
          </EmptyState>
        )}
      </div>
    </Container>
  );
}
