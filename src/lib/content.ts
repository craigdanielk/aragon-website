import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import type { PostMeta, Post } from "./types";
import { loadPublished } from "./aragon/published";
import { loadPreview } from "./aragon/preview";

const CONTENT_DIR = path.join(process.cwd(), "content");

function getPostsFromDir(section: "blog" | "conversations"): Post[] {
  const dir = path.join(CONTENT_DIR, section);

  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));

  return files
    .map((filename) => {
      const filePath = path.join(dir, filename);
      const raw = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(raw);
      const stats = readingTime(content);

      const meta: PostMeta = {
        title: data.title || "",
        date: data.date || "",
        slug: data.slug || filename.replace(/\.mdx$/, ""),
        section,
        pillar: data.pillar,
        excerpt: data.excerpt || "",
        tags: data.tags || [],
        win: data.win || false,
        status: data.status || "published",
        readingTime: stats.text,
        heroImage: data.heroImage,
        ogImage: data.ogImage,
      };

      return { meta, content };
    })
    .filter((p) => p.meta.status === "published")
    .sort(newestFirst);
}

function newestFirst(a: Post, b: Post): number {
  return new Date(b.meta.date).getTime() - new Date(a.meta.date).getTime();
}

/** Database posts and MDX files together. The database wins on a shared slug. */
async function loadBlog(): Promise<{ posts: Post[]; known: boolean }> {
  const { posts, retired, known } = await loadPublished();
  const taken = new Set([...posts.map((p) => p.meta.slug), ...retired]);
  const files = getPostsFromDir("blog").filter((p) => !taken.has(p.meta.slug));
  return { posts: [...posts, ...files].sort(newestFirst), known };
}

export async function getBlogPosts(): Promise<Post[]> {
  return (await loadBlog()).posts;
}

export async function getConversationPosts(): Promise<Post[]> {
  return getPostsFromDir("conversations");
}

export async function getPostBySlug(
  section: "blog" | "conversations",
  slug: string
): Promise<Post | null> {
  if (section === "conversations") {
    return getPostsFromDir(section).find((p) => p.meta.slug === slug) || null;
  }
  const preview = await loadPreview(slug);
  if (preview) return preview;

  const { posts, known } = await loadBlog();
  const post = posts.find((p) => p.meta.slug === slug);
  if (post) return post;
  // An outage is not a missing page: failing keeps the last good copy cached
  // instead of replacing it with a 404.
  if (!known) throw new Error("Content database unavailable");
  return null;
}

export async function getAllPosts(): Promise<Post[]> {
  const all = await Promise.all([getBlogPosts(), getConversationPosts()]);
  return all.flat().sort(newestFirst);
}
