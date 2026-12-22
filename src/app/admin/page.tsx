import { ButtonLink, TextLink } from "@/design/components";
import { listPosts, messageFor, type PostStatus } from "@/lib/aragon/admin-db";
import { requireAdmin } from "@/lib/aragon/session";
import { Desk } from "./_components/desk";
import { Panel, PostStatusBadge, Refusal, When } from "./_components/ui";

// What needs a decision comes first.
const GROUPS: [string, PostStatus[], string][] = [
  ["Waiting for your decision", ["in_review"], "Nothing is waiting for a decision."],
  ["Approved, not published", ["approved"], "Nothing is waiting to be published."],
  ["Drafts", ["draft"], "No drafts. Stories from the content engine arrive here."],
  ["Published", ["published"], "Nothing has been published from the desk yet."],
  ["Archived", ["archived"], "Nothing is archived."],
];

export default async function QueuePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await requireAdmin();
  const { error } = await searchParams;
  const posts = await listPosts();
  return (
    <Desk admin={admin} title="Posts" aside={<ButtonLink href="/admin/posts/new" variant="secondary">Write a post</ButtonLink>}>
      {error && <Refusal message={messageFor(error)} />}
      {GROUPS.map(([title, statuses, empty]) => {
        const group = posts.filter((p) => statuses.includes(p.status));
        return (
          <Panel key={title} title={group.length ? `${title} (${group.length})` : title}>
            {group.length === 0 && <p className="text-small text-fg-subtle">{empty}</p>}
            <ul className="divide-y divide-line">
              {group.map((post) => (
                <li key={post.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-small text-fg-subtle">
                  <TextLink href={`/admin/posts/${post.id}`} variant="standalone" className="min-w-0 flex-1 basis-72 text-body break-words">
                    {post.revision.title}
                  </TextLink>
                  <span>{post.revision.agent_slug ?? "craig"}</span>
                  <When at={post.updated_at} />
                  {post.live_revision_id && post.status !== "published" && <span>Earlier version is live</span>}
                  <PostStatusBadge status={post.status} />
                </li>
              ))}
            </ul>
          </Panel>
        );
      })}
    </Desk>
  );
}
