// What the Aurelix Studio reads to draw this site: every public page and the
// sections on it. A section's key is the data-aurelix-section-key on the page;
// the browser tests compare the two.

export type PageType = "HOME" | "ABOUT" | "COLLECTION" | "CONTACT" | "EDITORIAL" | "CUSTOM";
export type SectionType = "HEADER" | "HERO" | "FEATURE" | "MEDIA" | "CTA" | "TEXT_BLOCK" | "FOOTER" | "CUSTOM";

export interface ContractSection {
  key: string;
  canonicalType: SectionType;
  label: string;
  /** Post text is written in this site's own review desk or in a file, so the Studio cannot edit it. */
  editability: "code-owned" | "non-editable";
}
export interface ContractPage {
  slug: string;
  route: string;
  label: string;
  type: PageType;
  sections: ContractSection[];
}
export interface ProjectContract {
  projectId: string;
  name: string;
  pages: ContractPage[];
}

export interface ContractPost {
  slug: string;
  title: string;
  hasReadNext: boolean;
}
export interface ContractInput {
  posts: ContractPost[];
  conversations: ContractPost[];
  agents: { slug: string; name: string }[];
  workflows: { slug: string; name: string }[];
}

const section = (key: string, canonicalType: SectionType, label: string, editability: ContractSection["editability"] = "code-owned"): ContractSection => ({
  key, canonicalType, label, editability,
});
const intro = section("intro", "HERO", "Introduction");

const page = (slug: string, route: string, label: string, type: PageType, sections: ContractSection[]): ContractPage => ({
  slug, route, label, type,
  sections: [section("site-header", "HEADER", "Site header"), ...sections, section("site-footer", "FOOTER", "Site footer")],
});

const postPage = (area: "blog" | "conversations", post: ContractPost) =>
  page(`${area}-${post.slug}`, `/${area}/${post.slug}`, post.title, "EDITORIAL", [
    section("post", "TEXT_BLOCK", "Post", "non-editable"),
    ...(post.hasReadNext ? [section("read-next", "FEATURE", "Read next")] : []),
  ]);

export function buildContract({ posts, conversations, agents, workflows }: ContractInput): ProjectContract {
  return {
    projectId: "aragon",
    name: "Aragon",
    pages: [
      page("home", "/", "Home", "HOME", [
        section("intro", "HERO", "Introduction and crew"),
        ...(posts.length ? [section("latest-writing", "FEATURE", "Latest writing")] : []),
        section("how-work-gets-done", "FEATURE", "How work gets done"),
        section("work-with-me", "CTA", "I also build these for other people"),
      ]),
      page("about", "/about", "About", "ABOUT", [
        intro,
        section("story", "TEXT_BLOCK", "The story, and how to get in touch"),
        section("team", "FEATURE", "The rest of the team"),
      ]),
      page("consultation", "/consultation", "Consultation", "CONTACT", [intro, section("website-form", "CTA", "Start with your website")]),
      page("blog", "/blog", "Writing", "COLLECTION", [intro, section("posts", "FEATURE", "Posts")]),
      page("conversations", "/conversations", "Conversations", "COLLECTION", [intro, section("posts", "FEATURE", "Conversations")]),
      page("agents", "/agents", "The crew", "COLLECTION", [
        intro,
        section("deciding", "FEATURE", "Deciding"),
        section("doing", "FEATURE", "Doing"),
        section("knowing", "FEATURE", "Knowing"),
        section("checking", "FEATURE", "Checking"),
        section("special-duties", "FEATURE", "Special duties"),
      ]),
      page("workflows", "/workflows", "Workflows", "COLLECTION", [intro, section("workflows", "FEATURE", "Workflows")]),
      page("builds", "/builds", "Builds", "COLLECTION", [intro, section("builds", "FEATURE", "Builds")]),
      page("open-source", "/open-source", "Open source", "COLLECTION", [intro, section("repositories", "FEATURE", "Repositories")]),
      page("architecture", "/architecture", "Architecture", "EDITORIAL", [
        intro,
        section("templatised-routes", "TEXT_BLOCK", "Templatised routes"),
        section("magentic-mode", "TEXT_BLOCK", "Magentic mode"),
        section("why-both", "TEXT_BLOCK", "Why both"),
        section("battlefield", "TEXT_BLOCK", "The Battlefield"),
        section("related-posts", "FEATURE", "Related posts"),
      ]),
      page("brand", "/brand", "Brand kit", "CUSTOM", [
        intro,
        section("logo", "MEDIA", "Four bars on a shield"),
        section("logo-versions", "MEDIA", "Logo versions"),
        section("colour", "FEATURE", "Colour"),
        section("type", "FEATURE", "Type"),
        section("space", "FEATURE", "Space and depth"),
        section("motion", "FEATURE", "Motion"),
        section("voice", "TEXT_BLOCK", "Voice"),
        section("agents", "FEATURE", "Agents"),
        section("components", "FEATURE", "Components"),
      ]),
      page("aurelix", "/aurelix", "Aurelix web builder", "CONTACT", [intro, section("request-form", "CTA", "Request form")]),
      page("aurelix-status", "/aurelix/status", "Aurelix build status", "CUSTOM", [intro]),
      ...agents.map((agent) =>
        page(`agent-${agent.slug}`, `/agents/${agent.slug}`, agent.name, "CUSTOM", [
          intro,
          section("own-words", "TEXT_BLOCK", "In its own words"),
          section("purpose", "TEXT_BLOCK", "What it is for"),
          section("abilities", "FEATURE", "Can do, and who it works with"),
          section("posts", "FEATURE", `Posts about ${agent.name}`),
          section("more-agents", "CUSTOM", "Previous and next agent"),
        ])
      ),
      ...workflows.map((workflow) =>
        page(`workflow-${workflow.slug}`, `/workflows/${workflow.slug}`, workflow.name, "CUSTOM", [
          intro,
          section("route", "MEDIA", "The route"),
          section("agents", "FEATURE", "Who is involved"),
          section("skills", "FEATURE", "Skills it uses"),
        ])
      ),
      ...posts.map((post) => postPage("blog", post)),
      ...conversations.map((post) => postPage("conversations", post)),
    ],
  };
}
