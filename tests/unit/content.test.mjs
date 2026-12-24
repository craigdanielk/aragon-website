import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { diffLines } from "../../src/lib/aragon/diff.ts";
import { deriveVerifier, verifierHash } from "../../src/lib/aragon/password.ts";
import { cleanExcerpt } from "../../src/lib/excerpt.ts";
import { jsonLd } from "../../src/lib/json-ld.ts";
import { bodyProblems, describeUnchanged, parseStoryPackage } from "../../src/lib/aragon/story-package.ts";
import { readJson } from "../../src/lib/server/request-guard.ts";
import { fetchPublicPage, isPublicAddress } from "../../src/lib/server/safe-fetch.ts";

const good = () => ({
  slug: "a-good-story", title: "A good story", excerpt: "An excerpt that is long enough.", pillar: "build-log",
  tags: ["agents"], author_type: "agent", agent: "sage", stream: "agents_journey", body: "Plain words. ".repeat(40),
  evidence: [`sha256:${"a".repeat(64)}`],
  redaction_report: { gate_version: "1", passed: true, residual_matches: 0, removed: { email: 2 } }, status: "draft",
});
const errorsFor = (change) => {
  const result = parseStoryPackage({ ...good(), ...change });
  return result.ok ? [] : result.errors;
};

test("a valid package passes, and its claimed status is dropped", () => {
  const draft = parseStoryPackage(good());
  const claimed = parseStoryPackage({ ...good(), status: "published" });
  assert.ok(draft.ok && claimed.ok);
  assert.ok(!("status" in claimed.story));
  assert.equal(draft.hash, claimed.hash);
  const reordered = parseStoryPackage(Object.fromEntries(Object.entries(good()).reverse()));
  assert.ok(reordered.ok && reordered.hash === draft.hash);
});

test("a sender learns which version is current, and that new evidence was not saved", () => {
  const { story } = parseStoryPackage({ ...good(), title: " A good story ", body: `${good().body}\r\nThe end.` });
  const first = { ...story, id: "a", revision_no: 1, agent_slug: "sage", title: "A good story", body: `${good().body}\nThe end.` };
  const second = { ...first, id: "b", revision_no: 2, body: "Other words." };
  const third = { ...first, id: "c", revision_no: 3 };
  const say = (current, revisions, evidence = story.evidence) => describeUnchanged({ ...story, evidence }, { current_revision_id: current, evidence: story.evidence }, revisions);

  const same = say("a", [first]);
  assert.deepEqual([same.version, same.current_version, same.evidence_saved], [1, 1, true]);
  assert.match(same.message, /is the current version\.$/);
  const older = say("b", [second, first], [`sha256:${"b".repeat(64)}`]);
  assert.deepEqual([older.version, older.current_version, older.evidence_saved], [1, 2, false]);
  assert.match(older.message, /Version 1 already holds this text, but version 2 is the current one\. .*evidence.*not saved/);
  // Someone went back to the first text: it is current again, as version 3.
  assert.equal(say("c", [third, second, first]).version, 3);
});

test("each broken field is named", () => {
  for (const [field, change] of Object.entries({
    slug: { slug: "../etc" }, title: { title: "<script>alert(1)</script>" }, excerpt: { excerpt: "short" },
    pillar: { pillar: "nope" }, tags: { tags: ["Bad Tag"] }, agent: { agent: null }, stream: { stream: 1 },
    body: { body: "too short" }, evidence: { evidence: ["/Users/someone/session"] }, author_type: { author_type: "bot" },
    redaction_report: { redaction_report: { ...good().redaction_report, passed: false } }, extra: { extra: 1 },
  })) assert.match(errorsFor(change).join("\n"), new RegExp(`^${field}:`, "m"), field);
  assert.ok(errorsFor({ redaction_report: undefined }).length);
  for (const input of [null, [], "x", 1]) assert.equal(parseStoryPackage(input).ok, false);
});

// The copy differs from the engine's file in one line: its $id is a plain name.
// Set that aside when comparing the two.
test("agrees with the content engine's schema", () => {
  const schema = JSON.parse(readFileSync(new URL("./story-package-v1.schema.json", import.meta.url), "utf8"));
  delete schema.$schema; // This version of ajv does not know the draft, only its keywords.
  const Ajv = createRequire(import.meta.url)("ajv"); // Comes with eslint.
  const valid = new Ajv().compile(schema);
  const changes = [
    {}, { extra: 1 }, { author_type: "craig", agent: null }, { author_type: "craig" }, { agent: null }, { agent: "Sage" },
    ...[2, 3, 80, 81].map((n) => ({ slug: "a".repeat(n) })), { slug: "a--b" }, { slug: "-a-b" },
    ...[4, 5, 140, 141].flatMap((n) => [{ title: "t".repeat(n) }, { title: "\u{1F600}".repeat(n) }]),
    ...[19, 20, 300, 301].map((n) => ({ excerpt: "e".repeat(n) })), ...[399, 400].map((n) => ({ body: "b".repeat(n) })),
    ...["pattern-library", "tool-autopsy", "market-context", "operations"].map((pillar) => ({ pillar })),
    ...["technical_blog", "debug_solutions", "industry_analysis", "other"].map((stream) => ({ stream })),
    { tags: [] }, { tags: ["a", "a"] }, { tags: [..."abcdefgh"] }, { tags: [..."abcdefghi"] }, { tags: ["a".repeat(41)] },
    { evidence: [] }, { evidence: ["a".repeat(64)] }, { evidence: [good().evidence[0], good().evidence[0]] },
    ...[{ passed: false }, { residual_matches: 1 }, { extra: 1 }, { removed: { a: -1 } }, { removed: { a: 1.5 } }, { removed: {} }]
      .map((c) => ({ redaction_report: { ...good().redaction_report, ...c } })),
  ];
  for (const change of changes) {
    const input = { ...good(), ...change };
    assert.equal(parseStoryPackage(input).ok, valid(input), JSON.stringify(change).slice(0, 100));
  }
  for (const field of schema.required) {
    const input = good();
    delete input[field];
    assert.equal(parseStoryPackage(input).ok, false, `${field} missing`);
  }
});

test("code and markup in a body are refused, but shown in code blocks they are fine", () => {
  for (const bad of [
    "import x from 'y'", "export const x = 1", "<script>alert(1)</script>", "Hi <img src=x onerror=alert(1)>",
    "<Component />", "<!-- hidden -->", "[x](javascript:alert(1))", "[x]: data:text/html,hi",
    "```\ncode\n```\n<b>after</b>", "`a` <i>b</i>", "Total: {1 + 1}",
  ]) assert.notDeepEqual(bodyProblems(bad), [], bad);
  for (const fine of [
    "```jsx\nimport x from 'y'\n<script>alert(1)</script>\n```", "Use `<div>` here", "Use `{x}` or \\{x}", "``a ` <b>``", "~~~\n<b>\n~~~",
    "a < b and c > d", "<https://example.com>", "import taxes rose", "[x](https://example.com)",
  ]) assert.deepEqual(bodyProblems(fine), [], fine);
});

test("differences show added and removed lines and fold the rest", () => {
  const before = Array.from({ length: 20 }, (_, i) => `line ${i}`);
  const after = [...before];
  after[10] = "changed";
  const diff = diffLines(before.join("\n"), after.join("\n"), 1);
  assert.deepEqual(diff.map((l) => `${l.kind}:${l.text}`), [
    "skipped:9 unchanged lines", "same:line 9", "removed:line 10", "added:changed", "same:line 11", "skipped:8 unchanged lines",
  ]);
  assert.deepEqual(diffLines("a\nb\nc", "a\nx\nb\nc\ny", 9).filter((l) => l.kind !== "same").map((l) => l.text), ["x", "y"]);
});

test("password keys depend on the person and the password", async () => {
  const [a, sameA, otherPassword, otherPerson] = await Promise.all([
    deriveVerifier("Craig@Example.com ", "correct horse"), deriveVerifier("craig@example.com", "correct horse"),
    deriveVerifier("craig@example.com", "wrong"), deriveVerifier("someone@example.com", "correct horse"),
  ]);
  assert.equal(a, sameA);
  assert.equal(new Set([a, otherPassword, otherPerson, verifierHash(a)]).size, 4);
});

test("only public addresses may be fetched", async () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.31.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0",
    "::1", "::", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "64:ff9b::a00:1", "2002:7f00:1::", "nonsense"])
    assert.equal(isPublicAddress(ip), false, ip);
  for (const ip of ["1.1.1.1", "93.184.216.34", "2606:4700:4700::1111"]) assert.equal(isPublicAddress(ip), true, ip);
  for (const url of ["http://127.0.0.1/", "http://2130706433/", "http://0x7f.1/", "http://[::1]/", "http://[::ffff:7f00:1]/",
    "http://localhost/", "file:///etc/passwd", "http://example.com:8080/", "http://user:pw@example.com/"])
    await assert.rejects(fetchPublicPage(url), /not allowed/i, url);
});

test("oversized and malformed bodies are refused", async () => {
  const post = (body) => new Request("http://x/", { method: "POST", body });
  const status = async (body) => {
    const result = await readJson(post(body), 100);
    return result.ok ? 200 : result.status;
  };
  assert.deepEqual(await Promise.all(['{"a":1}', "{", "x".repeat(101)].map(status)), [200, 400, 413]);
});

test("page data cannot close its own script tag, and still reads back the same", () => {
  const data = { headline: "</script><script>alert(1)</script><!-- a < b & c" };
  assert.doesNotMatch(jsonLd(data), /</);
  assert.deepEqual(JSON.parse(jsonLd(data)), data);
});

test("a cut-off excerpt ends at its last whole sentence", () => {
  assert.equal(cleanExcerpt("It is whole."), "It is whole.");
  assert.doesNotMatch(cleanExcerpt("The first sentence is long enough to stand alone. The second one was cut o..."), /cut o/);
});
