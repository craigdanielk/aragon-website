import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

// Names that are not shown here, by the owner's ruling. The repository is public, so they are kept as hashes.
const FORBIDDEN = new Set([
  "f3a5d253b21713cf629c",
  "b88e5a336c539f91ecbb",
  "ee3791a176c8faab842b",
  "bfe3f3481f176a640d25",
  "93eaa667f7ec901b75a1",
  "28d2378910dd91c80536",
  "d34d0e446ebfe084cd7f",
  "2bede107015941f64231",
  "7da8b72fb07f1e031751",
  "4c95d22a49c68e4fe469",
]);
const ROOT = join(import.meta.dirname, "../..");
const forbidden = (word) => FORBIDDEN.has(createHash("sha256").update(`aragon:${word}`).digest("hex").slice(0, 20));

/** Looks at every word, and every two or three neighbours run together, so spacing and hyphens hide nothing. */
export function find(text) {
  const words = text.toLowerCase().match(/[a-z]+[0-9]*|[0-9]+/g) ?? [];
  const seen = new Set();
  words.forEach((w, i) => [1, 2, 3].forEach((n) => seen.add(words.slice(i, i + n).join(""))));
  return [...seen].filter(forbidden);
}

test("the check itself notices a planted name", () => {
  assert.equal([...FORBIDDEN].length, 10);
  const planted = String.fromCharCode(106, 111, 103, 97);
  assert.equal(find(`Built for ${planted.toUpperCase()}-sport.`).length, 1);
  assert.deepEqual(find("Built for nobody in particular."), []);
});

test("no excluded name in the source, content or docs", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: ROOT, encoding: "utf8" })
    .split("\n")
    .filter((f) => /\.(tsx?|mjs|mdx?|css|json|sql|html|ya?ml|txt)$/.test(f) && f !== "package-lock.json" && existsSync(join(ROOT, f)));
  assert.ok(files.length > 100);
  // Only the file is named, because this output is public too.
  assert.deepEqual(files.filter((f) => find(f).length || find(readFileSync(join(ROOT, f), "utf8")).length), []);
});

test("no excluded name on a built page", (t) => {
  const app = join(ROOT, ".next/server/app");
  if (!existsSync(app)) return t.skip("run npm run build first");
  const pages = readdirSync(app, { recursive: true }).filter((f) => f.endsWith(".html"));
  assert.ok(pages.length > 50);
  // Drawings go too: a circle's radius can read like a name.
  const words = (html) => html.replace(/<(script|style|svg)\b[^>]*>.*?<\/\1>/gs, " ");
  assert.deepEqual(pages.filter((f) => find(words(readFileSync(join(app, f), "utf8"))).length), []);
});
