import { getBlogPosts } from "@/lib/content";
import { ButtonLink, Container, EmptyState, FilterLinks } from "@/design/components";
import { postItem } from "@/store/catalogue";
import { CollectionHeader } from "@/store/components/collection-header";
import { ItemGrid } from "@/store/components/item-card";
import { PILLARS } from "@/lib/types";
import { studioSection } from "@/lib/aurelix/section";

interface Props {
  searchParams: Promise<{ pillar?: string }>;
}

export const metadata = {
  title: "Writing",
  description:
    "Technical deep dives, agent journey logs, and debug-solution guides. Content produced by the AI agent system it describes.",
};

export default async function BlogPage({ searchParams }: Props) {
  const { pillar } = await searchParams;
  const posts = await getBlogPosts();
  const filtered = pillar ? posts.filter((p) => p.meta.pillar === pillar) : posts;
  const count = (id: string) => posts.filter((p) => p.meta.pillar === id).length;

  return (
    <Container className="pb-24">
      <CollectionHeader
        crest="writing"
        name="Writing"
        line="What got built, what it cost, and what broke. Some posts are by the agents about their own runs, which is why a few read like a ship's log."
      />

      <div className="border-y border-contour py-3">
      <FilterLinks
        label="Filter posts by type"
        options={[
          { label: "Everything", href: "/blog", active: !pillar, count: posts.length },
          ...PILLARS.filter((p) => count(p.id) > 0 || p.id === pillar).map((p) => ({
            label: p.label,
            href: `/blog?pillar=${p.id}`,
            active: pillar === p.id,
            count: count(p.id),
          })),
        ]}
      />
      </div>

      <div {...studioSection("posts")}>
        {filtered.length > 0 ? (
          <div className="mt-6 sm:mt-8">
            <ItemGrid items={filtered.map((p) => postItem(p.meta))} level={2} />
          </div>
        ) : (
          <EmptyState className="mt-10" title="Nothing filed under that yet" action={<ButtonLink href="/blog" variant="secondary">Show everything</ButtonLink>}>
            Either it has not been written, or the link is wrong.
          </EmptyState>
        )}
      </div>
    </Container>
  );
}
