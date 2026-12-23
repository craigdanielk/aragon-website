// Every public page, once. The sitemap and the Aurelix Studio's page list are
// both made from this, and a unit test fails when a page.tsx is missing here.

type PageType = "HOME" | "ABOUT" | "COLLECTION" | "PRODUCT_DETAIL" | "CONTACT" | "LEGAL" | "EDITORIAL" | "CUSTOM";
type SectionType = "HERO" | "FEATURE" | "PRODUCT_SHOWCASE" | "BENEFITS" | "FAQ" | "MEDIA" | "CTA" | "TEXT_BLOCK" | "CUSTOM";

export interface PageSection {
  /** The key given to studioSection() on the page. */
  key: string;
  /** Left out: made from the key. */
  label?: string;
  /** Left out: HERO for "intro", FEATURE for the rest. */
  type?: SectionType;
  /** The text comes from the review desk or a post file, so the Studio cannot edit it. */
  written?: boolean;
}

export interface SitePage {
  route: string;
  label: string;
  type: PageType;
  /** Top to bottom, without the site header and footer. A plain string is just a key. */
  sections: (string | PageSection)[];
  /** Left out: the page is public but not offered to search engines. */
  search?: { changeFrequency: "daily" | "weekly" | "monthly"; priority: number; updated?: string };
}

interface Named {
  slug: string;
  name: string;
}
interface ListedPost {
  slug: string;
  title: string;
  date: string;
  hasReadNext: boolean;
}
export interface SiteContent {
  posts: ListedPost[];
  conversations: ListedPost[];
  agents: Named[];
  workflows: Named[];
  /** The collections with a page of their own under /collections. */
  collections: Named[];
  projects: Named[];
  tools: (Named & { hasNeighbours: boolean })[];
}

/** Reachable, but in no list: not for search engines or the Studio. The desk (/admin) is never listed either. */
export const UNLISTED_ROUTES = ["/ip-portfolio", "/search"];

const search = (changeFrequency: "daily" | "weekly" | "monthly", priority: number, updated?: string) => ({ changeFrequency, priority, updated });
const text = (key: string, label?: string): PageSection => ({ key, label, type: "TEXT_BLOCK" });
const cta = (key: string, label?: string): PageSection => ({ key, label, type: "CTA" });
const media = (key: string, label?: string): PageSection => ({ key, label, type: "MEDIA" });
const postSections = (post: ListedPost) => [{ ...text("post"), written: true }, ...(post.hasReadNext ? ["read-next"] : [])];

export function sitePages({ posts, conversations, agents, workflows, collections, projects, tools }: SiteContent): SitePage[] {
  return [
    {
      route: "/", label: "Home", type: "HOME", search: search("weekly", 1),
      sections: ["intro", "built-with", "collections", { key: "out-in-the-world", type: "PRODUCT_SHOWCASE" }, { key: "the-wall", type: "PRODUCT_SHOWCASE" }, ...(posts.length ? [{ key: "latest-writing", label: "New writing" }] : []), cta("work-with-me")],
    },
    { route: "/collections", label: "Collections", type: "COLLECTION", search: search("weekly", 0.8), sections: ["intro", "collections"] },
    ...[...collections, { slug: "all", name: "The whole wall" }].map((c): SitePage => ({
      route: `/collections/${c.slug}`, label: c.name, type: "COLLECTION", search: search("weekly", 0.8), sections: ["intro", { key: "pieces", type: "PRODUCT_SHOWCASE" }],
    })),
    { route: "/tools", label: "Tools", type: "COLLECTION", search: search("weekly", 0.8), sections: ["intro", "tools"] },
    { route: "/about", label: "About", type: "ABOUT", search: search("monthly", 0.6), sections: ["intro", text("story"), { key: "team", label: "The rest of the team" }] },
    { route: "/consultation", label: "Consultation", type: "CONTACT", search: search("monthly", 0.9), sections: ["intro", cta("website-form")] },
    { route: "/blog", label: "Writing", type: "COLLECTION", search: search("daily", 0.9), sections: ["intro", "posts"] },
    { route: "/conversations", label: "Conversations", type: "COLLECTION", search: search("weekly", 0.7), sections: ["intro", "posts"] },
    { route: "/agents", label: "Agents", type: "COLLECTION", search: search("weekly", 0.8), sections: ["intro", "deciding", "doing", "knowing", "checking", "special-duties"] },
    { route: "/workflows", label: "Workflows", type: "COLLECTION", search: search("weekly", 0.8), sections: ["intro", "workflows"] },
    { route: "/builds", label: "Repositories", type: "COLLECTION", search: search("weekly", 0.8), sections: ["intro", "builds"] },
    { route: "/open-source", label: "Open source", type: "COLLECTION", search: search("weekly", 0.7), sections: ["intro", "repositories"] },
    {
      route: "/architecture", label: "Architecture", type: "EDITORIAL", search: search("monthly", 0.5),
      sections: ["intro", text("templatised-routes"), text("magentic-mode"), text("why-both"), text("battlefield"), "related-posts"],
    },
    {
      route: "/brand", label: "Brand kit", type: "CUSTOM", search: search("monthly", 0.4),
      sections: ["intro", media("logo"), media("logo-versions"), "colour", "type", { key: "space", label: "Space and depth" }, "motion", text("voice"), "agents", "components"],
    },
    { route: "/aurelix", label: "Aurelix web builder", type: "CONTACT", sections: ["intro", cta("request-form")] },
    { route: "/aurelix/status", label: "Aurelix build status", type: "CUSTOM", sections: ["intro"] },
    ...projects.map((project): SitePage => ({
      route: `/products/${project.slug}`, label: project.name, type: "PRODUCT_DETAIL", search: search("monthly", 0.8), sections: ["intro", { key: "related", label: "Related work" }],
    })),
    ...tools.map((tool): SitePage => ({
      route: `/tools/${tool.slug}`, label: tool.name, type: "CUSTOM", search: search("monthly", 0.4), sections: ["intro", "projects", ...(tool.hasNeighbours ? ["more-tools"] : [])],
    })),
    ...agents.map((agent): SitePage => ({
      route: `/agents/${agent.slug}`, label: agent.name, type: "CUSTOM", search: search("monthly", 0.6),
      sections: ["intro", text("own-words", "In its own words"), text("purpose", "What it is for"), { key: "abilities", label: "Can do, and who it works with" }, "posts", "more-agents"],
    })),
    ...workflows.map((workflow): SitePage => ({
      route: `/workflows/${workflow.slug}`, label: workflow.name, type: "CUSTOM", search: search("monthly", 0.6),
      sections: ["intro", media("route", "The route"), { key: "agents", label: "Who is involved" }, { key: "skills", label: "Skills it uses" }],
    })),
    ...posts.map((post): SitePage => ({
      route: `/blog/${post.slug}`, label: post.title, type: "EDITORIAL", search: search("monthly", 0.7, post.date), sections: postSections(post),
    })),
    ...conversations.map((post): SitePage => ({ route: `/conversations/${post.slug}`, label: post.title, type: "EDITORIAL", sections: postSections(post) })),
  ];
}
