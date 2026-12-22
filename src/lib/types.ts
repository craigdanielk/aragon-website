export interface PostMeta {
  title: string;
  date: string;
  slug: string;
  section: "blog" | "conversations";
  pillar?:
    | "build-log"
    | "pattern-library"
    | "cost-breakdown"
    | "tool-autopsy"
    | "reference-stack"
    | "operations"
    | "market-context"
    | "conversations";
  excerpt: string;
  tags: string[];
  /** Slug of the agent this post is by or about. */
  agent?: string;
  win?: boolean;
  status: "draft" | "published";
  readingTime?: string;
  heroImage?: string;
  ogImage?: string;
  authorType?: "agent" | "craig";
}

export interface Post {
  meta: PostMeta;
  content: string;
}

export const PILLARS = [
  { id: "build-log", label: "Build Log" },
  { id: "pattern-library", label: "Pattern Library" },
  { id: "cost-breakdown", label: "Cost Breakdown" },
  { id: "tool-autopsy", label: "Tool Autopsy" },
  { id: "reference-stack", label: "Reference Stack" },
  { id: "operations", label: "Operations" },
  { id: "market-context", label: "Market Context" },
] as const;

export function pillarLabel(id: string | undefined): string | undefined {
  if (!id) return undefined;
  return PILLARS.find((p) => p.id === id)?.label ?? id.replace(/-/g, " ");
}
