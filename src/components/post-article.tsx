import Image from "next/image";
import { Badge, Container, PostCard, PostMetaLine, Prose, TextLink, AgentArms } from "@/design/components";
import { ArticleSchema } from "@/components/schema-org";
import { PostRenderer } from "@/components/post-renderer";
import { getAllPosts, getPostAgent, toCard } from "@/lib/content";
import type { Post } from "@/lib/types";

/** One post, for both /blog and /conversations. */
export async function PostArticle({ post }: { post: Post }) {
  const { meta, content } = post;
  const card = toCard(meta);
  const agent = getPostAgent(meta);
  const siblings = (await getAllPosts()).filter((p) => p.meta.section === meta.section && p.meta.slug !== meta.slug);
  const related = [
    ...siblings.filter((p) => agent && getPostAgent(p.meta)?.slug === agent.slug),
    ...siblings.filter((p) => p.meta.pillar === meta.pillar),
  ];
  const next = [...new Map(related.map((p) => [p.meta.slug, p])).values()].slice(0, 3);
  const index = meta.section === "blog" ? { href: "/blog", label: "All posts" } : { href: "/conversations", label: "All conversations" };

  return (
    <>
      <article>
        <ArticleSchema post={meta} content={content} url={`/${meta.section}/${meta.slug}`} />
        <Container size="text">
          <header className="grid gap-6 pt-12 pb-10 sm:pt-20 sm:pb-12">
            <TextLink href={index.href} variant="quiet" className="justify-self-start text-small">
              {index.label}
            </TextLink>
            <h1 className="text-[2.25rem] leading-[1.05] font-[680] tracking-[-0.03em] sm:text-[3rem]">{meta.title}</h1>
            <PostMetaLine post={card} />
          </header>
          {meta.heroImage && (
            <Image src={meta.heroImage} alt="" width={1200} height={630} className="mb-12 h-auto w-full rounded-frame" priority />
          )}
          <Prose>
            <PostRenderer content={content} />
          </Prose>

          <footer className="mt-14 grid gap-8 pb-16">
            {meta.tags.length > 0 && (
              <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
                {meta.tags.map((tag) => (
                  <li key={tag}>
                    <Badge>{tag}</Badge>
                  </li>
                ))}
              </ul>
            )}
            {agent && (
              <aside data-agent={agent.slug} className="flex items-start gap-5 rounded-panel bg-agent-soft p-6">
                <AgentArms slug={agent.slug} className="h-16 w-auto" />
                <div className="grid justify-items-start gap-1">
                  <p className="font-semibold text-agent">{agent.name}</p>
                  <p className="font-serif text-lead italic">{agent.voice}</p>
                  <TextLink href={`/agents/${agent.slug}`} className="mt-1 text-small">
                    More about {agent.name}
                  </TextLink>
                </div>
              </aside>
            )}
          </footer>
        </Container>
      </article>
      {next.length > 0 && (
        <section className="bg-sunken py-12 sm:py-16">
          <Container size="text">
            <h2 className="text-title">Read next</h2>
            <div className="divide-y divide-line">
              {next.map((p) => (
                <PostCard key={p.meta.slug} post={toCard(p.meta)} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
