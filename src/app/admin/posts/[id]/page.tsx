import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPost, listAgents, listDecisions, listMedia, listRevisions, messageFor, type AdminPost, type Revision,
} from "@/lib/aragon/admin-db";
import { formToken, requireAdmin, type Admin } from "@/lib/aragon/session";
import { movePost } from "../../actions";
import { Changes } from "../../_components/changes";
import { Desk } from "../../_components/desk";
import { PostForm, type PostFormValues } from "../../_components/post-form";
import { Button, buttonClass, Field, inputClass, Notice, Panel, Status, When } from "../../_components/ui";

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
  const lastDecision = decisions[0];
  const reuse = at(query.use);
  const reusing = reuse && reuse.id !== current.id && post.status !== "archived";
  // The engine sent something newer than the version a person last saved.
  const theirs = current.created_by_name === ENGINE ? revisions.find((r) => r.created_by_name !== ENGINE) : undefined;

  return (
    <Desk
      admin={admin}
      title={current.title}
      aside={<a href={`/admin/posts/${id}/preview`} className={buttonClass()}>Preview</a>}
    >
      {query.done && DONE[query.done] && <Notice>{DONE[query.done]}</Notice>}
      {query.error && <Notice kind="error">{messageFor(query.error)}</Notice>}
      {theirs && !reuse && (
        <Notice>
          The content engine sent this version after {theirs.created_by_name} saved version {theirs.revision_no}. Nothing was lost:{" "}
          <Link href={`/admin/posts/${id}?from=${theirs.revision_no}&to=${current.revision_no}`} className="underline underline-offset-4">compare them</Link> or{" "}
          <Link href={`/admin/posts/${id}?use=${theirs.revision_no}`} className="underline underline-offset-4">go back to version {theirs.revision_no}</Link>.
        </Notice>
      )}
      {reusing && (
        <Notice>The form holds the text of version {reuse.revision_no}. Save to make it the current version.</Notice>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel title={`Version ${current.revision_no}`}>
          {post.status === "archived" ? (
            <p className="text-sm">Restore this post to a draft to edit it.</p>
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
        <div className="space-y-6">
          <Panel title="Decision">
            <div className="space-y-4 text-sm">
              <p className="flex items-center gap-3"><Status status={post.status} /> Version {current.revision_no}</p>
              {live && (
                <p>
                  <Link href={`/blog/${post.slug}`} className="underline underline-offset-4">Public page</Link> shows version {live.revision_no}
                </p>
              )}
              {post.status === "draft" && lastDecision?.decision === "sent_back" && (
                <Notice>{lastDecision.decided_by_name} sent this back: {lastDecision.note}</Notice>
              )}
              {reusing ? (
                <p>Save the text of version {reuse.revision_no} first, or <Link href={`/admin/posts/${id}`} className="underline underline-offset-4">return to version {current.revision_no}</Link>.</p>
              ) : (
                <Moves admin={admin} post={post} current={current} />
              )}
            </div>
          </Panel>
          <Panel title="Source">
            <dl className="space-y-2 text-sm">
              <div><dt className="opacity-70">Address</dt><dd className="break-all">/blog/{post.slug}</dd></div>
              <div>
                <dt className="opacity-70">Came from</dt>
                <dd>{{ engine: "Content engine", mdx: "Existing file", admin: "Written here" }[post.source]}</dd>
              </div>
              {post.redaction_report && (
                <div>
                  <dt className="opacity-70">Redaction check passed</dt>
                  <dd>
                    {Object.entries(post.redaction_report.removed ?? {}).map(([kind, n]) => `${kind}: ${n}`).join(", ") || "Nothing had to be removed"}
                  </dd>
                </div>
              )}
              {post.evidence.length > 0 && (
                <div>
                  <dt className="opacity-70">Evidence</dt>
                  <dd>
                    <details>
                      <summary className="cursor-pointer">{post.evidence.length} source {post.evidence.length === 1 ? "session" : "sessions"}</summary>
                      <ul className="mt-2 space-y-1 break-all font-mono text-xs">{post.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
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
          <Field label="Compare version">
            <select name="from" defaultValue={from?.revision_no} className={inputClass}>
              {revisions.map((r) => <option key={r.id} value={r.revision_no}>{r.revision_no}</option>)}
            </select>
          </Field>
          <Field label="with version">
            <select name="to" defaultValue={to.revision_no} className={inputClass}>
              {revisions.map((r) => <option key={r.id} value={r.revision_no}>{r.revision_no}</option>)}
            </select>
          </Field>
          <Button>Compare</Button>
        </form>
        {from && from.id !== to.id ? (
          <div className="mb-6" data-testid="changes">
            <p className="mb-3 text-sm">Version {from.revision_no} to version {to.revision_no}</p>
            <Changes from={from} to={to} />
          </div>
        ) : (
          <p className="mb-6 text-sm opacity-70">There is nothing to compare yet.</p>
        )}
        <ol className="divide-y divide-[var(--border)] text-sm">
          {revisions.map((r) => (
            <li key={r.id} className="py-3">
              <span className="font-medium">Version {r.revision_no}</span> by {r.created_by_name}, <When at={r.created_at} />
              {r.id !== current.id && post.status !== "archived" && (
                <> <Link href={`/admin/posts/${id}?use=${r.revision_no}`} className="underline underline-offset-4">Start from this version</Link></>
              )}
              {r.change_note && <p>{r.change_note}</p>}
              {decisions.filter((d) => d.revision_id === r.id).map((d) => (
                <p key={d.id} className="opacity-80">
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
  const move = (action: string, label: string, kind?: "primary" | "danger") => (
    <form action={movePost}>
      {hidden}
      <Button kind={kind} name="action" value={action} className="w-full">{label}</Button>
    </form>
  );
  const isOwner = admin.role === "owner";
  return (
    <div className="space-y-3">
      {post.status === "draft" && move("submit", "Send to review", "primary")}
      {post.status === "archived" && move("restore", "Restore to draft")}
      {isOwner && post.status === "in_review" && move("approve", "Approve this version", "primary")}
      {isOwner && post.status === "approved" && move("publish", "Publish", "primary")}
      {isOwner && (post.status === "in_review" || post.status === "approved") && (
        <form action={movePost} className="space-y-2">
          {hidden}
          <Field label="Note for the author"><textarea name="note" rows={3} required maxLength={2000} className={inputClass} /></Field>
          <Button name="action" value="send_back" className="w-full">Send back</Button>
        </form>
      )}
      {isOwner && post.live_revision_id && move("unpublish", "Unpublish", "danger")}
      {isOwner && !post.live_revision_id && post.status !== "archived" && move("archive", "Archive")}
      {!isOwner && (post.status === "in_review" || post.status === "approved") && <p>An owner decides from here.</p>}
    </div>
  );
}
