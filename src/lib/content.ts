import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { agents, getAgent } from "./agents";
import { cleanExcerpt } from "./excerpt";
import { pillarLabel, type PostMeta, type Post } from "./types";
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
        excerpt: cleanExcerpt(data.excerpt || ""),
        tags: data.tags || [],
        agent: typeof data.agent === "string" ? data.agent.toLowerCase() : undefined,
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

/** Whether a file in this repository holds a public post at this address. */
export const hasBlogFile = (slug: string): boolean => getPostsFromDir("blog").some((p) => p.meta.slug === slug);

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

/** Used on so many posts as a site-wide label that it says nothing about who a post is about. */
const SITE_TAG = "aragon";

/** Who a post is by or about: the `agent` field first, then a tag that names exactly one agent. */
export function getPostAgent(meta: PostMeta) {
  if (meta.agent) return getAgent(meta.agent);
  const named = agents.filter((a) => a.slug !== SITE_TAG && meta.tags.includes(a.slug));
  return named.length === 1 ? named[0] : undefined;
}

/** Posts for an agent's page. Posts that name the agent in `agent` come first, tagged ones after. */
export async function getPostsForAgent(slug: string): Promise<Post[]> {
  const posts = await getAllPosts();
  const own = posts.filter((p) => p.meta.agent === slug);
  const tagged = posts.filter(
    (p) => !own.includes(p) && p.meta.tags.includes(slug) && (slug !== SITE_TAG || !p.meta.tags.includes("fractalos")),
  );
  return [...own, ...tagged];
}

/** Up to three posts to read after this one: same agent first, then same subject. */
export function getReadNext(meta: PostMeta, all: Post[]): Post[] {
  const agent = getPostAgent(meta);
  const siblings = all.filter((p) => p.meta.section === meta.section && p.meta.slug !== meta.slug);
  const related = [
    ...siblings.filter((p) => agent && getPostAgent(p.meta)?.slug === agent.slug),
    ...siblings.filter((p) => p.meta.pillar === meta.pillar),
  ];
  return [...new Set(related)].slice(0, 4);
}

/** The shape PostCard takes. */
export function toCard(meta: PostMeta) {
  const agent = getPostAgent(meta);
  return {
    href: `/${meta.section}/${meta.slug}`,
    title: meta.title,
    date: meta.date,
    excerpt: meta.excerpt,
    category: pillarLabel(meta.pillar),
    readingTime: meta.readingTime,
    agent: agent && { slug: agent.slug, name: agent.name },
  };
}
