import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { agents, getAgent } from "./agents";
import { pillarLabel, type PostMeta, type Post } from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");

/** Some excerpts were cut off mid-word when they were generated. End those on a whole sentence or word. */
function cleanExcerpt(raw: string): string {
  const text = raw.replace(/[*_`]{1,2}([^*_`]+)[*_`]{1,2}/g, "$1").trim();
  if (!text.endsWith("...")) return text;
  const cut = text.slice(0, -3);
  const sentence = cut.match(/^.*[.!?](?=\s)/)?.[0];
  if (sentence && sentence.length > 60) return sentence;
  return cut.replace(/[\s,;:\u2014-]+\S*$/, "") + "\u2026";
}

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
    .sort(
      (a, b) =>
        new Date(b.meta.date).getTime() - new Date(a.meta.date).getTime()
    );
}

export function getBlogPosts(): Post[] {
  return getPostsFromDir("blog");
}

export function getConversationPosts(): Post[] {
  return getPostsFromDir("conversations");
}

export function getPostBySlug(
  section: "blog" | "conversations",
  slug: string
): Post | null {
  const posts = getPostsFromDir(section);
  return posts.find((p) => p.meta.slug === slug) || null;
}

export function getAllPosts(): Post[] {
  return [...getBlogPosts(), ...getConversationPosts()].sort(
    (a, b) =>
      new Date(b.meta.date).getTime() - new Date(a.meta.date).getTime()
  );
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
