import Link from "next/link";
import type { PostMeta } from "@/lib/types";

interface PostCardProps {
  post: PostMeta;
}

const pillarLabels: Record<string, string> = {
  "build-log": "Build Log",
  "pattern-library": "Pattern Library",
  "cost-breakdown": "Cost Breakdown",
  "tool-autopsy": "Tool Autopsy",
  "reference-stack": "Reference Stack",
  conversations: "Conversations",
};

export function PostCard({ post }: PostCardProps) {
  const href =
    post.section === "blog"
      ? `/blog/${post.slug}`
      : `/conversations/${post.slug}`;

  return (
    <article className="group py-6 border-b border-line-strong last:border-0">
      <Link href={href} className="block">
        <div className="flex items-center gap-3 mb-2">
          <time className="text-xs font-mono text-fg-muted">{post.date}</time>
          {post.pillar && (
            <span className="text-xs font-mono text-fg-muted bg-sunken px-2 py-0.5 rounded">
              {pillarLabels[post.pillar] || post.pillar}
            </span>
          )}
          {post.win && (
            <span className="text-xs font-mono text-success">
              win
            </span>
          )}
          {post.readingTime && (
            <span className="text-xs font-mono text-fg-muted">
              {post.readingTime}
            </span>
          )}
        </div>
        <h2 className="text-lg text-fg group-hover:text-fg transition-colors leading-tight">
          {post.title}
        </h2>
        {post.excerpt && (
          <p className="mt-2 text-sm text-fg-muted leading-relaxed line-clamp-2">
            {post.excerpt}
          </p>
        )}
      </Link>
    </article>
  );
}
