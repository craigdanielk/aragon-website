import { notFound } from "next/navigation";
import { getConversationPosts, getPostBySlug } from "@/lib/content";
import { PostArticle } from "@/components/post-article";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getConversationPosts();
  return posts.map((p) => ({ slug: p.meta.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug("conversations", slug);
  if (!post) return {};

  return {
    title: post.meta.title,
    description: post.meta.excerpt,
  };
}

export default async function ConversationPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug("conversations", slug);

  if (!post) notFound();

  return <PostArticle post={post} />;
}
