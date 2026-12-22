import { getBlogPosts, toCard } from "@/lib/content";
import { ButtonLink, Container, EmptyState, FilterLinks, PageHeader, PostCard } from "@/design/components";
import { PILLARS } from "@/lib/types";
import { studioSection } from "@/lib/aurelix/section";

interface Props {
  searchParams: Promise<{ pillar?: string }>;
}

export const metadata = {
  title: "Blog",
  description:
    "Technical deep dives, agent journey logs, and debug-solution guides. Content produced by the AI agent system it describes.",
};

export default async function BlogPage({ searchParams }: Props) {
  const { pillar } = await searchParams;
  const posts = await getBlogPosts();
  const filtered = pillar ? posts.filter((p) => p.meta.pillar === pillar) : posts;
  const count = (id: string) => posts.filter((p) => p.meta.pillar === id).length;

  const months = new Map<string, typeof posts>();
  for (const post of filtered) {
    const month = new Date(`${post.meta.date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
    months.set(month, [...(months.get(month) ?? []), post]);
  }

  return (
    <Container className="pb-24">
      <PageHeader title="Writing">
        What we built, what it cost, and what broke. Some posts are written by the agents about their own runs, which is
        why a few of them read like a ship&apos;s log.
      </PageHeader>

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

      <div {...studioSection("posts")}>
        {filtered.length > 0 ? (
          <div className="mt-10 grid gap-12">
            {[...months].map(([month, group]) => (
              <section key={month} className="grid gap-x-12 lg:grid-cols-[12rem_1fr]">
                <h2 className="pt-5 text-title lg:sticky lg:top-16 lg:self-start">{month}</h2>
                <div className="divide-y divide-line">
                  {group.map((post) => (
                    <PostCard key={post.meta.slug} post={toCard(post.meta)} />
                  ))}
                </div>
              </section>
            ))}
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
