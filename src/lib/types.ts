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
  win?: boolean;
  status: "draft" | "published";
  readingTime?: string;
  heroImage?: string;
  ogImage?: string;
  authorType?: "agent" | "craig";
  /** Slug of the agent that wrote it, when authorType is "agent". */
  agent?: string;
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
] as const;
