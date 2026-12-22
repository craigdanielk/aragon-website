import { agents } from "@/lib/agents";
import { buildContract } from "@/lib/aurelix/contract";
import { getAllPosts, getReadNext } from "@/lib/content";
import { workflows } from "@/lib/workflows";

// Published posts only, from the same loader as the public pages.
// Publishing refreshes this at once; the timer is the safety net.
export const revalidate = 300;

export async function GET() {
  const all = await getAllPosts();
  const listed = (area: "blog" | "conversations") =>
    all
      .filter((post) => post.meta.section === area)
      .map(({ meta }) => ({ slug: meta.slug, title: meta.title, hasReadNext: getReadNext(meta, all).length > 0 }));
  return Response.json(buildContract({ posts: listed("blog"), conversations: listed("conversations"), agents, workflows }));
}
