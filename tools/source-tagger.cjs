/* eslint-disable @typescript-eslint/no-require-imports -- loaders are CommonJS */
// Development only: writes data-src="file:line:column" on every plain JSX
// element, so a click in the Aurelix Studio leads back to the source line.
// next.config.ts loads this under `next dev` and never for a build.
const path = require("node:path");
const { parse } = require("@babel/parser");
const { default: MagicString } = require("magic-string");

const SKIP = new Set(["html", "head", "body", "script", "style", "meta", "link", "title", "noscript"]);

function walk(node, visit) {
  visit(node);
  for (const [key, value] of Object.entries(node)) {
    if (key === "loc") continue;
    for (const child of Array.isArray(value) ? value : [value]) if (typeof child?.type === "string") walk(child, visit);
  }
}

/** The source with tags added. Lines keep their numbers. */
function tagSource(source, file) {
  const code = new MagicString(source);
  walk(parse(source, { sourceType: "module", plugins: ["jsx", "typescript"] }).program, (node) => {
    if (node.type !== "JSXOpeningElement" || node.name.type !== "JSXIdentifier") return;
    const { name } = node.name;
    if (!/^[a-z]/.test(name) || SKIP.has(name) || node.attributes.some((a) => a.name?.name === "data-src")) return;
    const { line, column } = node.loc.start;
    code.appendLeft(node.name.end, ` data-src="${file}:${line}:${column + 1}"`);
  });
  return code.toString();
}

module.exports = function sourceTagger(source) {
  const file = path.relative(process.cwd(), this.resourcePath).split(path.sep).join("/");
  // Image routes draw with their own renderer, which has no use for the tags.
  return file.startsWith("src/") && !/image\.tsx$|\/route\.tsx$/.test(file) ? tagSource(source, file) : source;
};
module.exports.tagSource = tagSource;
