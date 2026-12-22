import { notFound } from "next/navigation";
import { buttonClass } from "@/design/components";
import { getPost, getRevision } from "@/lib/aragon/admin-db";
import { requireAdmin } from "@/lib/aragon/session";
import { PostStatusBadge } from "../../../../_components/ui";

/** The real public page in a frame, with the working copy of this one post. */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const post = await getPost((await params).id);
  if (!post) notFound();
  const revision = await getRevision(post.current_revision_id);
  return (
    <div className="px-5 py-6 sm:px-8">
      <div className="mb-4 flex flex-wrap items-center gap-4 text-small">
        <h1 className="text-lead font-semibold">Preview of version {revision.revision_no}</h1>
        <PostStatusBadge status={post.status} />
        <span>Only you can see this.</span>
        <a href={`/admin/posts/${post.id}/preview?close`} className={buttonClass({ variant: "secondary", className: "ml-auto" })}>Close preview</a>
      </div>
      <iframe
        src={`/blog/${post.slug}`}
        title={`Preview: ${revision.title}`}
        className="h-[80vh] w-full rounded-panel border border-line-strong"
      />
    </div>
  );
}
