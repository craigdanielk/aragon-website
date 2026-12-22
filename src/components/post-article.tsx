import Image from "next/image";
import { Badge, Container, Mon, PostMetaLine, Prose, TextLink } from "@/design/components";
import { ArticleSchema } from "@/components/schema-org";
import { PostRenderer } from "@/components/post-renderer";
import { getAllPosts, getPostAgent, getReadNext, toCard } from "@/lib/content";
import type { Post } from "@/lib/types";
import { ItemGrid } from "@/store/components/item-card";
import { postItem } from "@/store/catalogue";
import { studioSection } from "@/lib/aurelix/section";

/** One post, for both /blog and /conversations. */
export async function PostArticle({ post }: { post: Post }) {
  const { meta, content } = post;
  const card = toCard(meta);
  const agent = getPostAgent(meta);
  const next = getReadNext(meta, await getAllPosts());
  const index = meta.section === "blog" ? { href: "/blog", label: "All posts" } : { href: "/conversations", label: "All conversations" };

  return (
    <>
      <article {...studioSection("post")}>
        <ArticleSchema post={meta} content={content} url={`/${meta.section}/${meta.slug}`} />
        <Container size="text">
          <header className="grid gap-6 pt-12 pb-10 sm:pt-20 sm:pb-12">
            <TextLink href={index.href} variant="quiet" className="justify-self-start text-small">
              {index.label}
            </TextLink>
            <h1 className="text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.045em] sm:text-[3.25rem]">{meta.title}</h1>
            <PostMetaLine post={card} />
          </header>
          {meta.heroImage && (
            <Image src={meta.heroImage} alt="" width={1200} height={630} className="mb-12 h-auto w-full rounded-panel border border-contour" priority />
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
              <aside className="flex items-start gap-5 rounded-panel border border-contour bg-raised p-5 sm:p-6">
                <Mon id={agent.slug} className="size-16" />
                <div className="grid justify-items-start gap-1">
                  <p className="font-semibold">{agent.name}</p>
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
        <section {...studioSection("read-next")} className="border-t border-contour py-12 sm:py-16">
          <Container>
            <h2 className="mb-6 text-title">Read next</h2>
            <ItemGrid items={next.map(({ meta }) => postItem(meta))} />
          </Container>
        </section>
      )}
    </>
  );
}
