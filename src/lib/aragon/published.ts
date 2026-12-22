import readingTime from "reading-time";
import { getPublicSupabaseClient } from "@/lib/supabase-public";
import type { Post, PostMeta } from "@/lib/types";

/** One row of aragon_published_posts, or a revision shaped like one. */
export interface ContentRow {
  slug: string;
  title: string;
  excerpt: string;
  pillar: string;
  tags: string[];
  author_type: "agent" | "craig";
  agent_slug: string | null;
  body: string;
  hero_image: string | null;
  og_image: string | null;
  win: boolean;
  post_date: string | null;
}

export interface PublishedContent {
  posts: Post[];
  /** Slugs taken down on purpose; an MDX file with the same slug stays hidden. */
  retired: Set<string>;
  /** False when the database could not answer and nothing earlier is known. */
  known: boolean;
}

const TIMEOUT_MS = 2500;
const RETRY_AFTER_MS = 30_000;
// "No such table or function": the store has not been set up yet.
const NOT_SET_UP = new Set(["PGRST205", "PGRST202", "42P01", "42883"]);

let lastGood: PublishedContent | null = null;
let failedAt = 0;

export function toPost(row: ContentRow): Post {
  return {
    meta: {
      title: row.title,
      date: row.post_date ?? new Date().toISOString().slice(0, 10),
      slug: row.slug,
      section: "blog",
      pillar: row.pillar as PostMeta["pillar"],
      excerpt: row.excerpt,
      tags: row.tags,
      win: row.win,
      status: "published",
      readingTime: readingTime(row.body).text,
      heroImage: row.hero_image ?? undefined,
      ogImage: row.og_image ?? undefined,
      authorType: row.author_type,
      agent: row.agent_slug ?? undefined,
    },
    content: row.body,
  };
}

/** Published database posts. Never throws: the MDX files must always render. */
export async function loadPublished(): Promise<PublishedContent> {
  const fallback = lastGood ?? { posts: [], retired: new Set<string>(), known: false };
  if (Date.now() - failedAt < RETRY_AFTER_MS) return fallback;

  try {
    const db = getPublicSupabaseClient();
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    const [posts, retired] = await Promise.all([
      db.from("aragon_published_posts").select("*").abortSignal(signal),
      db.rpc("aragon_retired_slugs").abortSignal(signal),
    ]);
    const error = posts.error ?? retired.error;
    if (error && NOT_SET_UP.has(error.code)) {
      return { posts: [], retired: new Set(), known: true };
    }
    if (error) throw new Error(error.message);
    lastGood = {
      posts: (posts.data as ContentRow[]).map(toPost),
      retired: new Set(retired.data as string[]),
      known: true,
    };
    return lastGood;
  } catch (error) {
    failedAt = Date.now();
    console.error("Content database unavailable, using files:", error instanceof Error ? error.message : error);
    return fallback;
  }
}
