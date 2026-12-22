import { notFound } from "next/navigation";
import { getBlogPosts, getPostBySlug } from "@/lib/content";
import { PostArticle } from "@/components/post-article";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

// Publishing refreshes pages at once; this is the safety net.
export const revalidate = 300;

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((p) => ({ slug: p.meta.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug("blog", slug);
  if (!post) return {};

  return {
    title: post.meta.title,
    description: post.meta.excerpt,
    openGraph: {
      title: post.meta.title,
      description: post.meta.excerpt,
      type: "article",
      publishedTime: post.meta.date,
      images: [{ url: post.meta.ogImage ?? "/opengraph-image", width: 1200, height: 630 }],
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug("blog", slug);

  if (!post) notFound();

  return <PostArticle post={post} />;
}
