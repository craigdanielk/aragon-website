import { getConversationPosts, toCard } from "@/lib/content";
import { ButtonLink, Container, EmptyState, PageHeader, PostCard } from "@/design/components";
import { studioSection } from "@/lib/aurelix/section";

export const metadata = {
  title: "Conversations with Claude",
  description:
    "The human arc of building an AI system. What happened, what frustrated me, what clicked, what I learned.",
};

export default async function ConversationsPage() {
  const posts = await getConversationPosts();

  return (
    <Container className="pb-24">
      <PageHeader title="Conversations with Claude">
        The human side of building an AI system. What happened, what frustrated me, what clicked, and what I learned.
      </PageHeader>
      <div {...studioSection("posts")}>
        {posts.length > 0 ? (
          <div className="divide-y divide-line">
            {posts.map((post) => (
              <PostCard key={post.meta.slug} post={toCard(post.meta)} headingLevel={2} />
            ))}
          </div>
        ) : (
          <EmptyState title="None published yet" action={<ButtonLink href="/blog" variant="secondary">Read the blog instead</ButtonLink>}>
            There have been plenty of conversations. None of them are edited enough to put here.
          </EmptyState>
        )}
      </div>
    </Container>
  );
}
