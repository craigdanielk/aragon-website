import { agents } from "@/lib/agents";
import { getBlogPosts, toCard } from "@/lib/content";
import type { Post as PostSource } from "@/lib/types";
import type { CollectionId } from "./collections";
import { projects, type Project } from "./projects";
import type { CoverFacts } from "./components/post-cover";
import { TOOLS, namedTools, toolIds, type ToolId } from "./tools";

type Post = ReturnType<typeof toCard>;
export type Agent = (typeof agents)[number];

interface Base {
  id: string;
  name: string;
  line: string;
  href: string;
  collection: CollectionId;
  /** Everything worth matching a search against, in lower case. */
  haystack: string;
}
export type Item =
  | (Base & { kind: "project"; project: Project })
  | (Base & { kind: "post"; post: Post; cover: CoverFacts; /** Tools the text names. */ tools: ToolId[] })
  | (Base & { kind: "agent"; agent: Agent })
  | (Base & { kind: "tool"; tool: ToolId; uses: number });

const hay = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ").toLowerCase();

export const projectsUsing = (tool: ToolId) => projects.filter((p) => p.tools.includes(tool));

export const projectItems: Item[] = projects.map((p) => ({
  kind: "project", id: p.id, name: p.name, line: p.line, href: `/products/${p.id}`, collection: p.collection, project: p,
  haystack: hay(p.name, p.line, p.built, p.role, ...p.tools.map((t) => TOOLS[t].name)),
}));

export const agentItems: Item[] = agents.map((a) => ({
  kind: "agent", id: a.slug, name: a.name, line: a.role, href: `/agents/${a.slug}`, collection: "agents", agent: a,
  haystack: hay(a.name, a.role, a.description, ...a.capabilities),
}));

export const toolItems: Item[] = toolIds
  .map((id) => {
    const uses = projectsUsing(id).length;
    return {
      kind: "tool" as const, id, name: TOOLS[id].name, line: TOOLS[id].group, href: `/tools/${id}`, collection: "tools" as const, tool: id, uses,
      haystack: hay(TOOLS[id].name, TOOLS[id].group),
    };
  })
  .sort((a, b) => b.uses - a.uses);

export function postItem({ meta, content }: PostSource): Extract<Item, { kind: "post" }> {
  const post = toCard(meta);
  const tools = namedTools(`${meta.title}. ${meta.excerpt} ${content}`);
  return {
    kind: "post", id: meta.slug, name: meta.title, line: meta.excerpt, href: post.href, collection: "writing", post,
    cover: { slug: meta.slug, sections: content.match(/^## /gm)?.length ?? 0 },
    tools,
    haystack: hay(meta.title, meta.excerpt, post.category, post.agent?.name, ...meta.tags, ...tools.map((t) => TOOLS[t].name)),
  };
}

export const getPostItems = async () => (await getBlogPosts()).map(postItem);

/** Every item in the store, posts from the database included. */
export async function getCatalogue(): Promise<Item[]> {
  return [...projectItems, ...(await getPostItems()), ...agentItems, ...toolItems];
}

export { rank as search } from "./rank";
