import { notFound } from "next/navigation";
import { Button, Select, TextLink, Textarea, buttonClass } from "@/design/components";
import {
  getPost, listAgents, listDecisions, listMedia, listRevisions, messageFor, type AdminPost, type Revision,
} from "@/lib/aragon/admin-db";
import { formToken, requireAdmin, type Admin } from "@/lib/aragon/session";
import { hasBlogFile } from "@/lib/content";
import { movePost } from "../../actions";
import { Changes } from "../../_components/changes";
import { Desk } from "../../_components/desk";
import { PostForm, type PostFormValues } from "../../_components/post-form";
import { Notice, Panel, PostStatusBadge, Refusal, When } from "../../_components/ui";

const DONE: Record<string, string> = {
  created: "Draft created.",
  saved: "New version saved.",
  submit: "Sent to review.",
  approve: "Approved. It is not public until you publish it.",
  send_back: "Sent back to draft with your note.",
  publish: "Published. It is now public.",
  unpublish: "Unpublished. The public page is gone.",
  archive: "Archived.",
  restore: "Restored to draft.",
};

const ENGINE = "content engine";

const toValues = (r: Revision): PostFormValues => ({
  title: r.title, excerpt: r.excerpt, pillar: r.pillar, tags: r.tags.join(", "), author_type: r.author_type,
  agent: r.agent_slug ?? "", stream: r.stream ?? "", body: r.body, hero_image: r.hero_image ?? "",
  og_image: r.og_image ?? "", win: r.win, post_date: r.post_date ?? "",
});

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ done?: string; error?: string; from?: string; to?: string; use?: string }>;
}

export default async function PostPage({ params, searchParams }: Props) {
  const admin = await requireAdmin();
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();
  const query = await searchParams;
  const [revisions, decisions, agents, images] = await Promise.all([
    listRevisions(id), listDecisions(id), listAgents(), listMedia(),
  ]);
  const current = revisions.find((r) => r.id === post.current_revision_id);
  if (!current) notFound();

  const at = (n: string | undefined) => revisions.find((r) => String(r.revision_no) === n);
  const live = revisions.find((r) => r.id === post.live_revision_id);
  // With nothing chosen, show what would change on the public page.
  const to = at(query.to) ?? current;
  const from = at(query.from) ?? (live && live.id !== current.id ? live : revisions.find((r) => r.revision_no === to.revision_no - 1));
  const versions = revisions.map((r) => ({ value: String(r.revision_no), label: String(r.revision_no) }));
  const lastDecision = decisions[0];
  const reuse = at(query.use);
  const reusing = reuse && reuse.id !== current.id && post.status !== "archived";
  // The engine sent something newer than the version a person last saved.
  const theirs = current.created_by_name === ENGINE ? revisions.find((r) => r.created_by_name !== ENGINE) : undefined;

  return (
    <Desk
      admin={admin}
      title={current.title}
      // A plain link: opening a preview sets cookies, so it must never be prefetched.
      aside={<a href={`/admin/posts/${id}/preview`} className={buttonClass({ variant: "secondary" })}>Preview</a>}
    >
      {query.done && DONE[query.done] && <Notice>{DONE[query.done]}</Notice>}
      {query.error && <Refusal message={messageFor(query.error)} />}
      {theirs && !reuse && (
        <Notice>
          The content engine sent this version after {theirs.created_by_name} saved version {theirs.revision_no}. Nothing was lost:{" "}
          <TextLink href={`/admin/posts/${id}?from=${theirs.revision_no}&to=${current.revision_no}`}>compare them</TextLink> or{" "}
          <TextLink href={`/admin/posts/${id}?use=${theirs.revision_no}`}>go back to version {theirs.revision_no}</TextLink>.
        </Notice>
      )}
      {reusing && (
        <Notice>The form holds the text of version {reuse.revision_no}. Save to make it the current version.</Notice>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel title={`Version ${current.revision_no}`}>
          {post.status === "archived" ? (
            <p className="text-small">Restore this post to a draft to edit it.</p>
          ) : (
            <PostForm
              key={`${current.id}-${reuse?.id}`}
              formToken={formToken(admin.token)}
              agents={agents}
              images={images}
              post={{ id, revisionId: current.id, resetsReview: post.status === "approved" || post.status === "published" }}
              values={toValues(current)}
              start={reuse && toValues(reuse)}
            />
          )}
        </Panel>
        <div className="grid gap-6">
          <Panel title="Decision">
            <div className="grid gap-4 text-small">
              <p className="flex items-center gap-3"><PostStatusBadge status={post.status} /> Version {current.revision_no}</p>
              {live && (
                <p>
                  <TextLink href={`/blog/${post.slug}`}>Public page</TextLink> shows version {live.revision_no}
                  {live.id !== current.id && `. Publishing version ${current.revision_no} replaces it`}
                </p>
              )}
              {!live && post.status !== "archived" && hasBlogFile(post.slug) && (
                <Notice>
                  A story is already public <TextLink href={`/blog/${post.slug}`}>at this address</TextLink>, from a file.
                  Publishing this one replaces it.
                </Notice>
              )}
              {post.status === "draft" && lastDecision?.decision === "sent_back" && (
                <Notice>{lastDecision.decided_by_name} sent this back: {lastDecision.note}</Notice>
              )}
              {reusing ? (
                <p>Save the text of version {reuse.revision_no} first, or <TextLink href={`/admin/posts/${id}`}>return to version {current.revision_no}</TextLink>.</p>
              ) : (
                <Moves admin={admin} post={post} current={current} />
              )}
            </div>
          </Panel>
          <Panel title="Source">
            <dl className="grid gap-3 text-small">
              <div><dt className="text-fg-subtle">Address</dt><dd className="break-all">/blog/{post.slug}</dd></div>
              <div>
                <dt className="text-fg-subtle">Came from</dt>
                <dd>{{ engine: "Content engine", mdx: "Existing file", admin: "Written here" }[post.source]}</dd>
              </div>
              {post.redaction_report && (
                <div>
                  <dt className="text-fg-subtle">The sender reports that its redaction check passed; not checked here</dt>
                  <dd>
                    {Object.entries(post.redaction_report.removed ?? {}).map(([kind, n]) => `${kind}: ${n}`).join(", ") || "It reports nothing removed"}
                  </dd>
                </div>
              )}
              {post.evidence.length > 0 && (
                <div>
                  <dt className="text-fg-subtle">Evidence</dt>
                  <dd>
                    <details>
                      <summary className="cursor-pointer">{post.evidence.length} source {post.evidence.length === 1 ? "session" : "sessions"}</summary>
                      <ul className="mt-2 grid gap-1 break-all font-mono text-meta">{post.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
                    </details>
                  </dd>
                </div>
              )}
            </dl>
          </Panel>
        </div>
      </div>
      <Panel title="History">
        <form key={`${from?.revision_no}-${to.revision_no}`} method="get" className="mb-5 flex flex-wrap items-end gap-3">
          <Select label="Compare version" name="from" defaultValue={from?.revision_no} options={versions} />
          <Select label="with version" name="to" defaultValue={to.revision_no} options={versions} />
          <Button type="submit" variant="secondary" className="h-11">Compare</Button>
        </form>
        {from && from.id !== to.id ? (
          <div className="mb-6" data-testid="changes">
            <p className="mb-3 text-small">Version {from.revision_no} to version {to.revision_no}</p>
            <Changes from={from} to={to} />
          </div>
        ) : (
          <p className="mb-6 text-small text-fg-subtle">There is nothing to compare yet.</p>
        )}
        <ol className="divide-y divide-line text-small">
          {revisions.map((r) => (
            <li key={r.id} className="py-3">
              <span className="font-medium">Version {r.revision_no}</span> by {r.created_by_name}, <When at={r.created_at} />
              {r.id !== current.id && post.status !== "archived" && (
                <> <TextLink href={`/admin/posts/${id}?use=${r.revision_no}`}>Start from this version</TextLink></>
              )}
              {r.change_note && <p>{r.change_note}</p>}
              {decisions.filter((d) => d.revision_id === r.id).map((d) => (
                <p key={d.id} className="text-fg-muted">
                  {d.decision === "approved" ? "Approved" : "Sent back"} by {d.decided_by_name}, <When at={d.decided_at} />{d.note && `: ${d.note}`}
                </p>
              ))}
            </li>
          ))}
        </ol>
      </Panel>
    </Desk>
  );
}

function Moves({ admin, post, current }: { admin: Admin; post: AdminPost; current: Revision }) {
  const hidden = (
    <>
      <input type="hidden" name="form_token" value={formToken(admin.token)} />
      <input type="hidden" name="post_id" value={post.id} />
      {/* What is on screen: the database refuses if anything newer exists. */}
      <input type="hidden" name="revision_id" value={current.id} />
      <input type="hidden" name="content_hash" value={current.content_hash} />
    </>
  );
  const move = (action: string, label: string, variant: "primary" | "secondary" | "danger" = "secondary") => (
    <form action={movePost}>
      {hidden}
      <Button type="submit" variant={variant} name="action" value={action} className="w-full">{label}</Button>
    </form>
  );
  const isOwner = admin.role === "owner";
  return (
    <div className="grid gap-3">
      {post.status === "draft" && move("submit", "Send to review", "primary")}
      {post.status === "archived" && move("restore", "Restore to draft")}
      {isOwner && post.status === "in_review" && move("approve", "Approve this version", "primary")}
      {isOwner && post.status === "approved" && move("publish", "Publish", "primary")}
      {isOwner && (post.status === "in_review" || post.status === "approved") && (
        <form action={movePost} className="grid gap-2">
          {hidden}
          <Textarea label="Note for the author" name="note" rows={3} required maxLength={2000} />
          <Button type="submit" variant="secondary" name="action" value="send_back" className="w-full">Send back</Button>
        </form>
      )}
      {isOwner && post.live_revision_id && move("unpublish", "Unpublish", "danger")}
      {isOwner && !post.live_revision_id && post.status !== "archived" && move("archive", "Archive")}
      {!isOwner && (post.status === "in_review" || post.status === "approved") && <p>An owner decides from here.</p>}
    </div>
  );
}
