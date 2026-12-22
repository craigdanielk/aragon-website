#!/usr/bin/env node
// Fails when a component hardcodes a colour instead of using a design token.
//   node scripts/design/check-colors.mjs            check src/
//   node scripts/design/check-colors.mjs --count    print the total only
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
/** Where raw values are allowed to live. */
const ALLOWED = [
  "src/design/tokens/",
];
/** Reported, not failed, until these areas have moved onto the tokens. */
const PENDING = ["src/app/admin/"];

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTIL =
  "bg|text|border(?:-[xytrblse])?|ring(?:-offset)?|outline|fill|stroke|from|via|to|divide|decoration|placeholder|accent|caret|shadow";
const RULES = [
  { name: "Tailwind palette class", re: new RegExp(`(?<![\\w-])(?:${UTIL})-(?:${PALETTE})-\\d{2,3}(?:\\/\\d+)?(?![\\w-])`, "g") },
  { name: "white/black class", re: new RegExp(`(?<![\\w-])(?:${UTIL})-(?:white|black)(?:\\/\\d+)?(?![\\w-])`, "g") },
  { name: "hex colour", re: /(?<![\w&/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g },
  { name: "colour function", re: /(?<![\w-])(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/g },
  { name: "old colour variable", re: /var\(--(?:background|foreground|surface(?:-elevated)?|border|accent-(?:blue|green)[\w-]*)\)/g },
];

function walk(dir) {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`;
    return e.isDirectory() ? walk(p) : /\.(tsx?|jsx?|css)$/.test(e.name) ? [p] : [];
  });
}

const hits = [];
for (const file of walk("src")) {
  if (ALLOWED.some((a) => file.startsWith(a))) continue;
  readFileSync(path.join(ROOT, file), "utf8").split("\n").forEach((line, i) => {
    if (line.includes("design-check-ignore")) return;
    for (const { name, re } of RULES)
      for (const m of line.matchAll(re)) hits.push({ file, line: i + 1, name, value: m[0] });
  });
}

const pending = hits.filter((h) => PENDING.some((p) => h.file.startsWith(p)));
const failing = hits.filter((h) => !pending.includes(h));

if (process.argv.includes("--count")) {
  console.log(failing.length);
  process.exit(0);
}
for (const h of failing.slice(0, 60)) console.error(`${h.file}:${h.line}  ${h.name}: ${h.value}`);
if (failing.length > 60) console.error(`... and ${failing.length - 60} more`);
if (pending.length) console.warn(`note: ${pending.length} hardcoded colours in areas not yet moved (${PENDING.join(", ")})`);
if (failing.length) {
  console.error(`\nFAIL ${failing.length} hardcoded colours. Use a token class instead (bg-raised, text-fg-muted, border-line). See /brand.`);
  process.exit(1);
}
console.log("ok: no hardcoded colours");
