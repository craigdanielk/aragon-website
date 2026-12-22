/**
 * Repo IP tag data — sourced from Supabase artifacts table (artifact_type='repo_ip_tag').
 * Falls back to the public repositories in portfolio.ts if Supabase is unavailable.
 */

import { getPublicSupabaseClient } from "./supabase-public";
import { portfolioRepos } from "./portfolio";

export type RepoTag = "open-source" | "licensed-open-source" | "ip-private";

export interface TaggedRepo {
  name: string;
  description: string;
  tag: RepoTag;
  githubUrl: string;
  language: string;
  stars: number;
  license: string;
  scoreData: Record<string, number>;
}

/** Without the database we only know which repositories are public. We do not guess at licences. */
function staticFallback(): TaggedRepo[] {
  return portfolioRepos.flatMap((r) =>
    r.github
      ? [{ name: r.name, description: r.description, tag: "open-source" as const, githubUrl: r.github, language: r.techStack[0] ?? "", stars: 0, license: "", scoreData: {} }]
      : [],
  );
}

/** Fetch tagged repos from Supabase artifacts table. */
async function fetchFromSupabase(): Promise<TaggedRepo[]> {
  const client = getPublicSupabaseClient();
  const { data, error } = await client
    .from("artifacts")
    .select("title,status,notes,location,payload")
    .eq("artifact_type", "repo_ip_tag")
    .order("title")
    // A database that hangs must not hang the build.
    .abortSignal(AbortSignal.timeout(5000));

  if (error || !data) return [];

  return data.map((row) => {
    const p = (row.payload as Record<string, unknown>) ?? {};
    return {
      name: row.title ?? "",
      description: (row.notes as string) ?? "",
      tag: (row.status as RepoTag) ?? "open-source",
      githubUrl: (row.location as string) ?? (p.github_url as string) ?? "",
      language: (p.language as string) ?? "",
      stars: (p.stars as number) ?? 0,
      license: (p.license as string) ?? "",
      scoreData: (p.score_data as Record<string, number>) ?? {},
    };
  });
}

/** Get all repos tagged as open-source or licensed-open-source. */
export async function getPublicRepos(): Promise<TaggedRepo[]> {
  try {
    const rows = await fetchFromSupabase();
    if (rows.length > 0) {
      return rows.filter(
        (r) => r.tag === "open-source" || r.tag === "licensed-open-source"
      );
    }
  } catch {
    // fallthrough to static
  }
  return staticFallback();
}

/** Get all repos tagged as ip-private (for the portfolio page). */
export async function getPrivateRepos(): Promise<TaggedRepo[]> {
  try {
    const rows = await fetchFromSupabase();
    if (rows.length > 0) {
      return rows.filter((r) => r.tag === "ip-private");
    }
  } catch {
    // fallthrough
  }
  // Which repositories count as private is only recorded in the database. Without it, say nothing.
  return [];
}
