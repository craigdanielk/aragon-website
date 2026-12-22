import { cookies, draftMode } from "next/headers";
import type { Post } from "@/lib/types";
import { getPostBySlug, getRevision } from "./admin-db";
import { toPost } from "./published";
import { adminState } from "./session";

/** Holds the one slug being previewed. Useless without a live admin session. */
export const PREVIEW_COOKIE = "aragon_preview";

/**
 * The working copy of a post, for a signed-in reviewer who opened its preview.
 * The public page renders it through its normal path, so what is reviewed is
 * exactly what will be published. Everyone else gets null.
 */
export async function loadPreview(slug: string): Promise<Post | null> {
  if (!(await draftMode()).isEnabled) return null;
  if ((await cookies()).get(PREVIEW_COOKIE)?.value !== slug) return null;
  if ((await adminState()).state !== "in") return null;
  const post = await getPostBySlug(slug);
  if (!post) return null;
  const revision = await getRevision(post.current_revision_id);
  return toPost({
    ...revision,
    slug,
    post_date: revision.post_date ?? post.first_published_at?.slice(0, 10) ?? null,
  });
}
