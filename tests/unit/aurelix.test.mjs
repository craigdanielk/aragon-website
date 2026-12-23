import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { buildContract } from "../../src/lib/aurelix/contract.ts";
import { UNLISTED_ROUTES, sitePages } from "../../src/lib/site-pages.ts";
import { STUDIO_ORIGIN, framingStudio, studioOrigins } from "../../src/lib/aurelix/origins.ts";

const { tagSource } = createRequire(import.meta.url)("../../tools/source-tagger.cjs");

test("only the Studio may frame the site, plus a local one off Vercel", () => {
  const local = "http://localhost:3000";
  assert.deepEqual(studioOrigins({}), [STUDIO_ORIGIN]);
  assert.deepEqual(studioOrigins({ AURELIX_LOCAL_STUDIO: local }), [STUDIO_ORIGIN, local]);
  assert.deepEqual(studioOrigins({ AURELIX_LOCAL_STUDIO: local, VERCEL: "1" }), [STUDIO_ORIGIN]);
  for (const bad of ["https://evil.example", "http://localhost:3000.evil.example", "http://localhost:3000 *", "http://localhost", "*", "x\nhttp://localhost:3000"])
    assert.deepEqual(studioOrigins({ AURELIX_LOCAL_STUDIO: bad }), [STUDIO_ORIGIN], bad);
});

test("the bridge starts only directly under an exact Studio origin", () => {
  const framed = (ancestorOrigins, referrer = "") => ({ parent: {}, location: { ancestorOrigins }, document: { referrer } });
  const origins = [STUDIO_ORIGIN];
  assert.equal(framingStudio(framed([STUDIO_ORIGIN]), origins), STUDIO_ORIGIN);
  assert.equal(framingStudio(framed(undefined, `${STUDIO_ORIGIN}/studio?project=aragon`), origins), STUDIO_ORIGIN);
  for (const other of ["https://evil.example", "http://aurelix-board.vercel.app", `${STUDIO_ORIGIN}.evil.example`, `${STUDIO_ORIGIN}:8443`, "https://x-aurelix-board.vercel.app", "null", ""]) {
    assert.equal(framingStudio(framed([other]), origins), null, other);
    assert.equal(framingStudio(framed(undefined, other && `${other}/`), origins), null, other);
  }
  // The Studio further up does not count, and the referrer cannot overrule the browser's own answer.
  assert.equal(framingStudio(framed(["https://evil.example", STUDIO_ORIGIN], STUDIO_ORIGIN), origins), null);
  const top = { location: { ancestorOrigins: [] }, document: { referrer: `${STUDIO_ORIGIN}/` } };
  top.parent = top;
  assert.equal(framingStudio(top, origins), null);
});

// The browser tests cannot see this one: the bridge never starts under a stranger.
test("every message leaves with the Studio's exact origin as its target", () => {
  const source = readFileSync(new URL("../../src/lib/aurelix/bridge.ts", import.meta.url), "utf8");
  assert.deepEqual(source.match(/postMessage\([^)]*\)/g), ["postMessage(message, studio)"]);
});

const post = { slug: "a-post", title: "A post", date: "2026-01-01", hasReadNext: false };
const none = { posts: [], conversations: [], agents: [], workflows: [], collections: [], projects: [], tools: [] };
const some = { posts: [post], conversations: [{ ...post, hasReadNext: true }], agents: [{ slug: "sage", name: "SAGE" }], workflows: [{ slug: "w", name: "W" }],
  collections: [{ slug: "clients", name: "Client builds" }], projects: [{ slug: "p", name: "P" }], tools: [{ slug: "t", name: "T", hasNeighbours: true }] };

test("every page file is in the page list, or named as unlisted", () => {
  const listed = sitePages(some).map((p) => p.route);
  const files = globSync("**/page.tsx", { cwd: new URL("../../src/app/", import.meta.url).pathname });
  assert.ok(files.length > 15);
  for (const file of files) {
    if (file.startsWith("@")) continue; // A panel over another page, with no address of its own.
    const route = `/${file.replace(/(^|\/)page\.tsx$/, "")}`.replace(/\/\([^)]+\)/g, "") || "/";
    if (/^\/admin(\/|$)/.test(route)) continue;
    const pattern = new RegExp(`^${route.replace(/\[[^\]]+\]/g, "[^/]+")}$`);
    assert.equal(listed.some((r) => pattern.test(r)), !UNLISTED_ROUTES.includes(route), `${file}: add ${route} to src/lib/site-pages.ts`);
  }
});

test("contract: unique pages, unique keys, nothing private", () => {
  const { pages } = buildContract(sitePages(some));
  for (const field of ["slug", "route"]) assert.equal(new Set(pages.map((p) => p[field])).size, pages.length, field);
  for (const p of pages) assert.equal(new Set(p.sections.map((s) => s.key)).size, p.sections.length, p.route);
  assert.ok(!pages.some((p) => /^\/(admin|ip-portfolio|api)/.test(p.route)));
  const at = (route) => pages.find((p) => p.route === route).sections;
  assert.ok(!at("/blog/a-post").some((s) => s.key === "read-next"));
  assert.ok(at("/conversations/a-post").some((s) => s.key === "read-next"));
  assert.deepEqual(at("/blog").map((s) => [s.canonicalType, s.label]), [["HEADER", "Site header"], ["HERO", "Introduction"], ["FEATURE", "Posts"], ["FOOTER", "Site footer"]]);
  assert.ok(!buildContract(sitePages(none)).pages[0].sections.some((s) => s.key === "latest-writing"));
});

test("source tags name the exact place, once, on plain elements only", () => {
  const source = 'export const A = () => (\n  <section className="x">\n    <Link href="/">go</Link>\n    <h2>{t}</h2>\n  </section>\n);\n';
  const tagged = tagSource(source, "src/a.tsx");
  assert.match(tagged, /<section data-src="src\/a\.tsx:2:3" className="x">/);
  assert.match(tagged, /<h2 data-src="src\/a\.tsx:4:5">/);
  assert.match(tagged, /<Link href/);
  assert.equal(tagSource(tagged, "src/a.tsx"), tagged);
  assert.equal(tagSource("const a = <html><body /></html>;", "src/a.tsx"), "const a = <html><body /></html>;");
});
