#!/usr/bin/env node
// Generates tokens.css and aragon-tokens.json from src/design/tokens/index.ts.
// `--check` writes nothing and exits 1 if the generated files are stale or a contrast pair fails.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import * as t from "../../src/design/tokens/index.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CSS = path.join(root, "src/design/tokens/tokens.css");
const JSON_OUT = path.join(root, "public/brand/aragon-tokens.json");
const check = process.argv.includes("--check");
const problems = [];

for (const { fg, bg, min } of t.contrastPairs) {
  for (const theme of ["light", "dark"]) {
    const r = t.contrast(t.color[fg][theme], t.color[bg][theme]);
    if (r < min) problems.push(`contrast: ${fg} on ${bg} (${theme}) is ${r.toFixed(2)}, needs ${min}`);
  }
}

const slugs = Object.keys(t.agentHue);
const agentSource = readFileSync(path.join(root, "src/lib/agents.ts"), "utf8");
for (const [, slug] of agentSource.matchAll(/^\s*slug: "([^"]+)"/gm)) {
  if (!slugs.includes(slug)) problems.push(`agent "${slug}" has no colour in agentHue`);
}

const rem = (px) => `${px / 16}rem`;
const vars = (theme) => [
  ...Object.entries(t.color).map(([k, v]) => `  --ar-${k}: ${v[theme]};`),
  ...Object.entries(t.elevation).map(([k, v]) => `  --ar-shadow-${k}: ${v[theme]};`),
];
const agentVars = (theme, prefix) =>
  slugs.map((s) => {
    const c = t.agentColor(s);
    return `${prefix}[data-agent="${s}"] { --ar-agent: ${c.text[theme]}; --ar-agent-soft: ${c.soft[theme]}; --ar-agent-solid: ${c.solid[theme]}; }`;
  });

const css = `/* Generated from src/design/tokens/index.ts by \`npm run design:build\`. Do not edit. */

:root {
  color-scheme: light;
${vars("light").join("\n")}
}

.dark {
  color-scheme: dark;
${vars("dark").join("\n")}
}

${agentVars("light", "").join("\n")}
${agentVars("dark", ".dark ").join("\n")}

@theme inline {
${Object.keys(t.color).map((k) => `  --color-${k}: var(--ar-${k});`).join("\n")}
  --color-agent: var(--ar-agent, var(--ar-accent));
  --color-agent-soft: var(--ar-agent-soft, var(--ar-accent-soft));
  --color-agent-solid: var(--ar-agent-solid, var(--ar-accent));
${Object.keys(t.elevation).map((k) => `  --shadow-${k}: var(--ar-shadow-${k});`).join("\n")}
${Object.entries(t.font).map(([k, v]) => `  --font-${k}: var(${v.variable}), ${v.fallback};`).join("\n")}
}

@theme {
${Object.entries(t.type)
  .map(([k, v]) => `  --text-${k}: ${rem(v.size)};\n  --text-${k}--line-height: ${v.line};\n  --text-${k}--letter-spacing: ${v.tracking}em;\n  --text-${k}--font-weight: ${v.weight};`)
  .join("\n")}
${Object.entries(t.radius).map(([k, v]) => `  --radius-${k}: ${v.px}px;`).join("\n")}
${Object.entries(t.motion.duration).map(([k, v]) => `  --transition-duration-${k}: ${v.ms}ms;`).join("\n")}
${Object.entries(t.motion.easing).map(([k, v]) => `  --ease-${k}: ${v.value};`).join("\n")}
${Object.entries(t.layout).map(([k, v]) => `  --container-${k}: ${rem(v.px)};`).join("\n")}
}
`;

const pickTheme = (o, theme) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[theme]]));
const json =
  JSON.stringify(
    {
      name: "ARAGON design tokens",
      source: "https://github.com/craigdanielk/aragon-website/blob/main/src/design/tokens/index.ts",
      units: { type: "px", space: "px", radius: "px", motion: "ms" },
      color: { light: pickTheme(t.color, "light"), dark: pickTheme(t.color, "dark") },
      agent: Object.fromEntries(slugs.map((s) => [s, t.agentColor(s)])),
      contrastPairs: t.contrastPairs,
      font: { sans: "Archivo", serif: "Source Serif 4", mono: "Geist Mono" },
      type: t.type,
      space: t.space,
      radius: t.radius,
      elevation: t.elevation,
      motion: t.motion,
      layout: t.layout,
    },
    null,
    2,
  ) + "\n";

const read = (f) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };
if (check) {
  if (read(CSS) !== css) problems.push("tokens.css is stale: run `npm run design:build`");
  if (read(JSON_OUT) !== json) problems.push("aragon-tokens.json is stale: run `npm run design:build`");
}
if (problems.length) {
  console.error(problems.map((p) => `FAIL ${p}`).join("\n"));
  process.exit(1);
}
if (!check) {
  writeFileSync(CSS, css);
  writeFileSync(JSON_OUT, json);
}
console.log(`tokens ok: ${Object.keys(t.color).length} colour roles, ${slugs.length} agents, ${t.contrastPairs.length} contrast pairs x 2 themes`);
