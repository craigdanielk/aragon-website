import { notFound } from "next/navigation";
import { getPost, getRevision } from "@/lib/aragon/admin-db";
import { requireAdmin } from "@/lib/aragon/session";
import { buttonClass, Status } from "../../../../_components/ui";

/** The real public page in a frame, with the working copy of this one post. */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const post = await getPost((await params).id);
  if (!post) notFound();
  const revision = await getRevision(post.current_revision_id);
  return (
    <div className="px-6 py-6">
      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
        <h1 className="font-semibold">Preview of version {revision.revision_no}</h1>
        <Status status={post.status} />
        <span>Only you can see this.</span>
        <a href={`/admin/posts/${post.id}/preview?close`} className={`${buttonClass()} ml-auto`}>Close preview</a>
      </div>
      <iframe
        src={`/blog/${post.slug}`}
        title={`Preview: ${revision.title}`}
        className="h-[80vh] w-full rounded-md border border-[var(--border)]"
      />
    </div>
  );
}
