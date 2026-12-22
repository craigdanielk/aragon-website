// Tries to break the content store's rules directly in the database.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { startLocalDb } from "../support/local-db.mjs";

const sha = (s) => createHash("sha256").update(s).digest("hex");
const q = (v) => (v === null ? "null" : `'${String(v).replaceAll("'", "''")}'`);
const OWNER = "o".repeat(43);
const EDITOR = "e".repeat(43);

let db;
const as = (role, sql) => db.run(`set role ${role}; ${sql}`);
const site = (sql) => as("service_role", sql);
const fails = (fn, pattern) => assert.throws(fn, (e) => pattern.test(e.message) || assert.fail(e.message));

const story = (slug, extra = {}) => ({
  slug, title: `Story ${slug}`, excerpt: "An excerpt long enough to pass.", pillar: "build-log", tags: ["agents"],
  author_type: "agent", agent: "sage", stream: "agents_journey", body: "The body of the story.",
  evidence: [`sha256:${sha(slug)}`],
  redaction_report: { gate_version: "1", passed: true, residual_matches: 0, removed: {} }, status: "draft", ...extra,
});
const importStory = (pkg) =>
  JSON.parse(site(`select public.aragon_import_story(${q(JSON.stringify(pkg))}::jsonb, ${q(sha(JSON.stringify(pkg)))})`));
const post = (slug) => {
  const [id, status, current, live, hash] = db.run(
    `select p.id, p.status, p.current_revision_id, p.live_revision_id, r.content_hash from public.aragon_posts p
     join public.aragon_post_revisions r on r.id = p.current_revision_id where slug = ${q(slug)}`).split("|");
  return { id, status, current, live, hash };
};
const move = (slug, action, { token = OWNER, note = null, revision, hash } = {}) => {
  const p = post(slug);
  return site(`select public.aragon_move_post(${q(token)}, ${q(p.id)}, ${q(action)}, ${q(revision ?? p.current)}, ${q(hash ?? p.hash)}, ${q(note)})`);
};
const edit = (slug, body, token = OWNER) => {
  const p = post(slug);
  const content = { ...story(slug), body };
  return JSON.parse(site(`select public.aragon_save_revision(${q(token)}, ${q(p.id)}, ${q(p.current)}, ${q(JSON.stringify(content))}::jsonb, null)`));
};
const publish = (slug) => ["submit", "approve", "publish"].forEach((a) => move(slug, a));
const publicSlugs = () => as("anon", "select slug from public.aragon_published_posts order by 1").split("\n").filter(Boolean);

before(() => {
  db = startLocalDb();
  db.prepare();
  db.migrate();
  db.run(`select public.aragon_set_admin_user('owner@example.com', 'Owner', 'owner', ${q(sha("owner-key"))});
          select public.aragon_set_admin_user('editor@example.com', 'Editor', 'editor', ${q(sha("editor-key"))});`);
  site(`select public.aragon_sign_in('owner@example.com', 'owner-key', ${q(OWNER)}, 'ip1');
        select public.aragon_sign_in('editor@example.com', 'editor-key', ${q(EDITOR)}, 'ip1');`);
});
after(() => db?.stop());

test("an imported story is a draft whatever status it claims", () => {
  assert.equal(importStory(story("claims-published", { status: "published" })).status, "draft");
  assert.equal(post("claims-published").status, "draft");
  assert.deepEqual(publicSlugs(), []);
});

test("anonymous readers cannot read drafts, private columns or private tables", () => {
  importStory(story("private-draft"));
  assert.equal(as("anon", "select count(id) from public.aragon_posts"), "0");
  assert.equal(as("anon", "select count(body) from public.aragon_post_revisions"), "0");
  for (const sql of [
    "select evidence from public.aragon_posts", "select * from public.aragon_post_revisions",
    "select created_by_name from public.aragon_post_revisions", "select persona from public.aragon_agents",
    "select 1 from public.aragon_audit_log", "select 1 from public.aragon_admin_users",
    "select 1 from public.aragon_media", "select 1 from public.aragon_post_decisions",
    "insert into public.aragon_posts (slug, source) values ('anon-post', 'admin')",
    "update public.aragon_posts set status = 'published'", "delete from public.aragon_posts",
    "truncate public.aragon_posts", "select public.aragon_whoami('x')",
    "select public.aragon_import_mdx('anon-post', '{}')", "select public.aragon_sign_in('a@b', 'x', 'y', 'z')",
  ]) for (const role of ["anon", "authenticated"]) fails(() => as(role, sql), /permission denied/);
});

test("the service key alone cannot write tables, read credentials or make users", () => {
  for (const sql of [
    "update public.aragon_posts set status = 'approved'", "insert into public.aragon_posts (slug, source) values ('abc', 'mdx')",
    "insert into public.aragon_post_decisions (post_id) values (gen_random_uuid())", "truncate public.aragon_audit_log",
    "select 1 from public.aragon_admin_users", "select 1 from public.aragon_admin_sessions",
    "insert into public.aragon_admin_sessions values ('a', gen_random_uuid(), now(), now())",
    `select public.aragon_set_admin_user('x@y.z', 'X', 'owner', ${q(sha("x"))})`,
    "select public.aragon_add_revision(gen_random_uuid(), '{}', null, 'x', null, null)",
  ]) fails(() => site(sql), /permission denied/);
  fails(() => move("private-draft", "submit", { token: "n".repeat(43) }), /aragon:no_session/);
});

test("publishing needs review and approval, in order", () => {
  importStory(story("in-order"));
  fails(() => move("in-order", "publish"), /aragon:not_approved/);
  fails(() => move("in-order", "approve"), /aragon:transition_not_allowed/);
  move("in-order", "submit");
  fails(() => move("in-order", "publish"), /aragon:not_approved/);
  move("in-order", "approve");
  assert.ok(!publicSlugs().includes("in-order"));
  move("in-order", "publish");
  assert.ok(publicSlugs().includes("in-order"));
});

test("an edit after approval returns to review and cannot be published", () => {
  importStory(story("edited-late"));
  move("edited-late", "submit");
  move("edited-late", "approve");
  assert.equal(edit("edited-late", "Changed after approval.").status, "in_review");
  fails(() => move("edited-late", "publish"), /aragon:not_approved/);
});

test("approval is refused for content the reviewer did not have on screen", () => {
  importStory(story("moved-on"));
  move("moved-on", "submit");
  const seen = post("moved-on");
  edit("moved-on", "Someone else edited this.");
  fails(() => move("moved-on", "approve", { revision: seen.current, hash: seen.hash }), /aragon:stale/);
  fails(() => move("moved-on", "approve", { hash: sha("wrong") }), /aragon:stale/);
});

test("correcting a live post keeps the approved version up until the new one is published", () => {
  importStory(story("live-fix"));
  publish("live-fix");
  edit("live-fix", "Corrected text.");
  const body = () => as("anon", "select body from public.aragon_published_posts where slug = 'live-fix'");
  assert.equal(body(), "The body of the story.");
  assert.equal(as("anon", "select count(id) from public.aragon_post_revisions where body = 'Corrected text.'"), "0");
  move("live-fix", "approve");
  move("live-fix", "publish");
  assert.equal(body(), "Corrected text.");
});

test("unpublishing removes the post and lists its slug as retired", () => {
  importStory(story("taken-down"));
  publish("taken-down");
  move("taken-down", "unpublish");
  assert.ok(!publicSlugs().includes("taken-down"));
  assert.equal(as("anon", "select count(id) from public.aragon_posts where slug = 'taken-down'"), "0");
  assert.match(as("anon", "select public.aragon_retired_slugs()"), /taken-down/);
  importStory(story("never-public"));
  move("never-public", "archive");
  assert.doesNotMatch(as("anon", "select public.aragon_retired_slugs()"), /never-public/);
});

test("editors can edit and submit but not approve, publish or change personas", () => {
  importStory(story("editor-role"));
  edit("editor-role", "Edited by the editor.", EDITOR);
  move("editor-role", "submit", { token: EDITOR });
  fails(() => move("editor-role", "approve", { token: EDITOR }), /aragon:forbidden/);
  fails(() => move("editor-role", "send_back", { token: EDITOR, note: "x" }), /aragon:forbidden/);
  move("editor-role", "approve");
  fails(() => move("editor-role", "publish", { token: EDITOR }), /aragon:forbidden/);
  fails(() => site(`select public.aragon_save_agent(${q(EDITOR)}, 'sage', 'SAGE', '', '', '', true)`), /aragon:forbidden/);
});

test("sending back needs a note and cancels the approval", () => {
  importStory(story("sent-back"));
  move("sent-back", "submit");
  fails(() => move("sent-back", "send_back", { note: "  " }), /aragon:note_required/);
  move("sent-back", "approve");
  move("sent-back", "send_back", { note: "Tighten the opening." });
  assert.equal(post("sent-back").status, "draft");
  move("sent-back", "submit");
  // The earlier approval of the same words no longer counts, even for the database owner.
  fails(() => db.run("update public.aragon_posts set status = 'approved' where slug = 'sent-back'"), /aragon:not_approved/);
});

test("the rules hold for the database owner writing tables directly", () => {
  importStory(story("direct-sql"));
  const p = post("direct-sql");
  fails(() => db.run("update public.aragon_posts set status = 'published' where slug = 'direct-sql'"), /aragon:transition_not_allowed/);
  fails(() => db.run("update public.aragon_posts set live_revision_id = current_revision_id where slug = 'direct-sql'"), /aragon:not_approved/);
  fails(() => db.run("insert into public.aragon_posts (slug, source, status) values ('born-live', 'admin', 'published')"), /aragon:must_start_as_draft/);
  fails(() => db.run(`update public.aragon_post_revisions set body = 'x' where id = ${q(p.current)}`), /aragon:append_only/);
  fails(() => db.run("delete from public.aragon_audit_log"), /aragon:append_only/);
  fails(() => db.run("truncate public.aragon_audit_log"), /aragon:append_only/);
  fails(() => db.run("delete from public.aragon_posts"), /aragon:append_only/);
  fails(() => db.run(`insert into public.aragon_post_decisions (post_id, revision_id, content_hash, decision, decided_by, decided_by_name)
    select ${q(p.id)}, ${q(p.current)}, 'wrong', 'approved', id, 'x' from public.aragon_admin_users where role = 'owner'`), /aragon:hash_mismatch/);
  fails(() => db.run(`insert into public.aragon_post_decisions (post_id, revision_id, content_hash, decision, decided_by, decided_by_name)
    select ${q(p.id)}, ${q(p.current)}, ${q(p.hash)}, 'approved', id, 'x' from public.aragon_admin_users where role = 'editor'`), /aragon:forbidden/);
});

test("a replayed import changes nothing, in any state", () => {
  const first = story("replayed");
  assert.equal(importStory(first).result, "created");
  assert.equal(importStory(first).result, "unchanged");
  const second = { ...first, body: "A better version." };
  assert.equal(importStory(second).result, "updated");
  assert.equal(importStory(first).result, "unchanged");
  publish("replayed");
  assert.equal(importStory(second).result, "unchanged");
  assert.equal(post("replayed").status, "published");
  assert.equal(db.run("select count(*) from public.aragon_post_revisions r join public.aragon_posts p on p.id = r.post_id where slug = 'replayed'"), "2");
});

const bodies = (slug) => db.run(`select string_agg(body, '|' order by revision_no) from public.aragon_post_revisions r
  join public.aragon_posts p on p.id = r.post_id where slug = ${q(slug)}`);

test("a changed story joins a person's edits as a new version to review", () => {
  importStory(story("hand-edited"));
  const p = post("hand-edited");
  const content = { ...story("hand-edited"), body: "Craig's words.", hero_image: "/images/chosen.png" };
  site(`select public.aragon_save_revision(${q(OWNER)}, ${q(p.id)}, ${q(p.current)}, ${q(JSON.stringify(content))}::jsonb, null)`);
  const changed = story("hand-edited", { body: "Engine's new words." });
  assert.deepEqual([importStory(changed).result, post("hand-edited").status], ["updated", "in_review"]);
  assert.equal(bodies("hand-edited"), "The body of the story.|Craig's words.|Engine's new words.");
  assert.equal(db.run(`select hero_image from public.aragon_post_revisions where id = ${q(post("hand-edited").current)}`), "/images/chosen.png");
  assert.equal(importStory(changed).result, "unchanged");
});

test("a changed story does not inherit an approval, and the live version stays up", () => {
  importStory(story("approved-then-changed"));
  move("approved-then-changed", "submit");
  move("approved-then-changed", "approve");
  assert.equal(importStory(story("approved-then-changed", { body: "New." })).status, "in_review");
  fails(() => move("approved-then-changed", "publish"), /aragon:not_approved/);

  importStory(story("live-then-changed"));
  publish("live-then-changed");
  assert.equal(importStory(story("live-then-changed", { body: "New." })).status, "in_review");
  fails(() => move("live-then-changed", "publish"), /aragon:not_approved/);
  assert.equal(as("anon", "select body from public.aragon_published_posts where slug = 'live-then-changed'"), "The body of the story.");
});

test("new evidence for the same words leaves the post and its approval alone", () => {
  importStory(story("same-words"));
  move("same-words", "submit");
  move("same-words", "approve");
  assert.equal(importStory(story("same-words", { evidence: [`sha256:${sha("more")}`] })).result, "unchanged");
  assert.equal(post("same-words").status, "approved");
  assert.equal(bodies("same-words"), "The body of the story.");
});

test("an import does not reopen an archived post or take over someone else's", () => {
  importStory(story("shelved"));
  move("shelved", "archive");
  const before = post("shelved");
  assert.equal(importStory(story("shelved", { body: "New." })).status, "archived");
  assert.deepEqual(post("shelved"), before);
  assert.equal(bodies("shelved"), "The body of the story.|New.");
  site(`select public.aragon_create_post(${q(OWNER)}, 'written-here', ${q(JSON.stringify(story("written-here")))}::jsonb)`);
  fails(() => importStory(story("written-here", { body: "New." })), /aragon:slug_taken/);
});

test("imports without a passing redaction report or a known agent are refused", () => {
  const report = story("x").redaction_report;
  for (const redaction_report of [undefined, null, {}, { ...report, passed: false }, { ...report, passed: "true" }, { ...report, residual_matches: 2 }])
    fails(() => importStory(story("no-report", { redaction_report })), /aragon:redaction_not_passed/);
  fails(() => importStory(story("no-agent", { agent: "nobody" })), /aragon:unknown_agent/);
});

test("short text cannot carry markup and images cannot carry scripts", () => {
  for (const extra of [{ title: "x</script><script>alert(1)</script>" }, { excerpt: "<img src=x onerror=alert(1)>" }, { tags: ["<b>"] }, { tags: ["ok", "<!--"] }])
    fails(() => importStory(story("markup", extra)), /check constraint/);
  for (const hero_image of ["javascript:alert(1)", "//evil.example/x.png", "/images/../../x", "https://x\"onload=1"]) {
    const content = JSON.stringify({ ...story("bad-image"), hero_image });
    fails(() => site(`select public.aragon_create_post(${q(OWNER)}, 'bad-image', ${q(content)}::jsonb)`), /check constraint/);
  }
});

test("saving identical content, or the same content with CRLF, is not an edit", () => {
  importStory(story("same-text", { body: "One\nTwo" }));
  move("same-text", "submit");
  move("same-text", "approve");
  const p = post("same-text");
  const save = (body) => JSON.parse(site(`select public.aragon_save_revision(${q(OWNER)}, ${q(p.id)}, ${q(p.current)}, ${q(JSON.stringify({ ...story("same-text"), body }))}::jsonb, null)`));
  assert.equal(save("One\r\nTwo").changed, false);
  assert.equal(post("same-text").status, "approved");
});

test("sign-in is throttled, for real and unknown addresses alike", () => {
  const signIn = (email, key, ip) => JSON.parse(site(`select public.aragon_sign_in(${q(email)}, ${q(key)}, ${q("t".repeat(43))}, ${q(ip)})`));
  for (const email of ["owner@example.com", "nobody@example.com"]) {
    for (let i = 0; i < 5; i++) assert.equal(signIn(email, "wrong", "ip-bad").reason, "invalid");
    assert.equal(signIn(email, "owner-key", "ip-bad").reason, "locked");
  }
  assert.equal(signIn("owner@example.com", "owner-key", "ip-good").ok, true);
});

test("disabled people, ended sessions and password changes lock out at once", () => {
  const who = (token) => site(`select public.aragon_whoami(${q(token)})`);
  assert.match(who(EDITOR), /Editor/);
  db.run("update public.aragon_admin_users set disabled_at = now() where email = 'editor@example.com'");
  assert.equal(who(EDITOR), "");
  assert.match(who("t".repeat(43)), /Owner/);
  site(`select public.aragon_sign_out(${q("t".repeat(43))})`);
  assert.equal(who("t".repeat(43)), "");
  db.run("update public.aragon_admin_sessions set expires_at = now() - interval '1 second'");
  assert.equal(who(OWNER), "");
});

test("the audit log names who did what", () => {
  assert.match(db.run("select string_agg(distinct actor_name || ':' || action, ',') from public.aragon_audit_log"),
    /Owner:approve.*Owner:publish.*content engine:imported/);
});

test("the rollbacks remove everything and the migrations apply again", () => {
  const count = () => db.run(`select (select count(*) from pg_class where relname like 'aragon%' and relkind in ('r', 'v', 'S'))
    + (select count(*) from pg_proc where proname like 'aragon%')`);
  assert.notEqual(count(), "0");
  db.rollback();
  assert.equal(count(), "0");
  db.migrate();
  assert.notEqual(count(), "0");
});
