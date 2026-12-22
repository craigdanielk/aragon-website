// Copies the MDX posts into the content store, each as a draft.
//   node scripts/import-mdx.mjs           shows what would happen, changes nothing
//   node scripts/import-mdx.mjs --apply   does it
// --apply needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Posts already in the
// store are left alone, and the site keeps serving each file until its database
// version is approved and published.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import matter from "gray-matter";
import { agents } from "../src/lib/agents.ts";
import { cleanExcerpt } from "../src/lib/excerpt.ts";

const apply = process.argv.includes("--apply");
const dir = path.join(import.meta.dirname, "../content/blog");

/** The same rule the site uses: a named agent, or the only agent among the tags. */
function agentFor(data) {
  if (data.agent) return String(data.agent).toLowerCase();
  const named = agents.filter((a) => a.slug !== "aragon" && (data.tags ?? []).includes(a.slug));
  return named.length === 1 ? named[0].slug : "aragon";
}

const posts = readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort().map((file) => {
  const { data, content } = matter(readFileSync(path.join(dir, file), "utf8"));
  const date = data.date instanceof Date ? data.date.toISOString() : String(data.date ?? "");
  return {
    file,
    slug: data.slug ?? file.replace(/\.mdx$/, ""),
    status: data.status ?? "published",
    content: {
      title: data.title,
      excerpt: cleanExcerpt(data.excerpt ?? ""),
      pillar: data.pillar,
      tags: data.tags ?? [],
      // Few files name an author. They came from the content engine, so none is
      // put down as Craig's own; correct any that are when reviewing.
      author_type: "agent",
      agent: agentFor(data),
      body: content,
      hero_image: data.heroImage ?? null,
      og_image: data.ogImage ?? null,
      win: data.win ?? false,
      post_date: date.slice(0, 10) || null,
    },
  };
});

let db;
if (apply) {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.");
    process.exit(1);
  }
  db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  console.log(`Writing to ${new URL(SUPABASE_URL).host}`);
}

let failed = 0;
for (const { file, slug, status, content } of posts) {
  let outcome = `would import as a draft (file is ${status})`;
  if (db) {
    const { data, error } = await db.rpc("aragon_import_mdx", { p_slug: slug, p_content: content });
    if (error) failed++;
    outcome = error ? `FAILED: ${error.message}` : data === "exists" ? "already in the store, left alone" : "imported as a draft";
  }
  console.log(`${file}: ${outcome}`);
}
console.log(`${posts.length} files, ${failed} failed.${apply ? "" : " Nothing was changed; add --apply to import."}`);
process.exitCode = failed ? 1 : 0;
