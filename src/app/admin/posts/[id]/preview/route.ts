import { cookies, draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getPost } from "@/lib/aragon/admin-db";
import { PREVIEW_COOKIE } from "@/lib/aragon/preview";
import { requireAdmin } from "@/lib/aragon/session";

/** Opens (or, with ?close, closes) the preview for this one post, in this browser only. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const post = await getPost((await params).id);
  if (!post) notFound();
  const jar = await cookies();
  const draft = await draftMode();
  if (new URL(request.url).searchParams.has("close")) {
    jar.delete(PREVIEW_COOKIE);
    draft.disable();
    redirect(`/admin/posts/${post.id}`);
  }
  jar.set(PREVIEW_COOKIE, post.slug, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600 });
  draft.enable();
  redirect(`/admin/posts/${post.id}/preview/view`);
}
