import { agents } from "./agents";
import { getAllPosts, getReadNext } from "./content";
import { sitePages } from "./site-pages";
import { workflows } from "./workflows";
import { collections } from "@/store/collections";
import { projects } from "@/store/projects";
import { TOOLS, toolIds } from "@/store/tools";

/** The page list for the site as it is now. Published posts only, from the same loader as the pages. */
export async function loadSitePages() {
  const all = await getAllPosts();
  const listed = (area: "blog" | "conversations") =>
    all
      .filter((post) => post.meta.section === area)
      .map(({ meta }) => ({ slug: meta.slug, title: meta.title, date: meta.date, hasReadNext: getReadNext(meta, all).length > 0 }));
  return sitePages({
    posts: listed("blog"), conversations: listed("conversations"),
    agents, workflows,
    collections: collections.filter((c) => c.href.startsWith("/collections/")).map((c) => ({ slug: c.id, name: c.name })),
    projects: projects.map((p) => ({ slug: p.id, name: p.name })),
    tools: toolIds.map((id) => ({ slug: id, name: TOOLS[id].name, hasNeighbours: toolIds.some((other) => other !== id && TOOLS[other].group === TOOLS[id].group) })),
  });
}
