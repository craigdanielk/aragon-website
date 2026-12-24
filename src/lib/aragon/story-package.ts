import { createHash } from "node:crypto";
import type { AdminPost, Revision } from "./admin-db";

// Mirrors the content engine's story-package-v1 schema. The database repeats
// the checks that matter for safety.
export const PACKAGE_MAX_BYTES = 512 * 1024;
export const STORY_PILLARS = ["pattern-library", "build-log", "tool-autopsy", "market-context"];
export const STREAMS = ["technical_blog", "agents_journey", "debug_solutions", "industry_analysis"];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FIELDS = [
  "slug", "title", "excerpt", "pillar", "tags", "author_type", "agent",
  "stream", "body", "evidence", "redaction_report", "status",
];

export interface StoryPackage {
  slug: string;
  title: string;
  excerpt: string;
  pillar: string;
  tags: string[];
  author_type: "agent" | "craig";
  agent: string | null;
  stream: string;
  body: string;
  evidence: string[];
  redaction_report: {
    gate_version: string;
    passed: true;
    residual_matches: 0;
    removed: Record<string, number>;
  };
}

type Result = { ok: true; story: StoryPackage; hash: string } | { ok: false; errors: string[] };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown, min: number, max: number): v is string =>
  typeof v === "string" && [...v.trim()].length >= min && [...v].length <= max;
const isUnique = (list: unknown[]) => new Set(list).size === list.length;

/** The Markdown with fenced and inline code removed, where markup is only text. */
function outsideCode(markdown: string): string {
  let fence: string | null = null;
  const lines = markdown.split(/\r?\n/).filter((line) => {
    const mark = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = null;
      return false;
    }
    if (mark && !(mark[1][0] === "`" && mark[2].includes("`"))) {
      fence = mark[1];
      return false;
    }
    return true;
  });
  return lines.join("\n").replace(/(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g, "");
}

/** Anything in the body that is code or HTML rather than Markdown. */
export function bodyProblems(markdown: string): string[] {
  const text = outsideCode(markdown);
  const problems: string[] = [];
  if (/^\s*(import|export)\s+(\w+.*\sfrom\s|[{*'"]|default\s|const\s|function\s)/m.test(text))
    problems.push("body: import and export statements are not allowed");
  if (/<\/?[a-zA-Z][\w-]*(\s[^<>]*)?\/?>|<!--|<!\w|<\?/.test(text))
    problems.push("body: HTML and JSX are not allowed; put examples in code blocks");
  if (/(?<!\\)\{/.test(text)) problems.push("body: put { in a code block or write \\{");
  if (/\]\(\s*<?\s*(javascript|vbscript|data):/i.test(text) || /^\s*\[[^\]]+\]:\s*<?(javascript|vbscript|data):/im.test(text))
    problems.push("body: links must use http, https, mailto or a path");
  return problems;
}

export function parseStoryPackage(input: unknown): Result {
  if (!isObject(input)) return { ok: false, errors: ["The request must be one JSON object"] };
  const errors: string[] = [];
  const check = (ok: boolean, message: string) => void (ok || errors.push(message));
  const p = input;

  for (const key of Object.keys(p)) check(FIELDS.includes(key), `${key.slice(0, 40)}: unknown field`);
  check("status" in p, "status: required");
  check(typeof p.slug === "string" && SLUG.test(p.slug) && p.slug.length >= 3 && p.slug.length <= 80,
    "slug: 3 to 80 lower-case letters, digits and single hyphens");
  check(isText(p.title, 5, 140), "title: 5 to 140 characters");
  check(isText(p.excerpt, 20, 300), "excerpt: 20 to 300 characters");
  for (const key of ["title", "excerpt"])
    check(typeof p[key] !== "string" || !/<[/!a-zA-Z]/.test(p[key]), `${key}: HTML is not allowed`);
  check(STORY_PILLARS.includes(p.pillar as string), `pillar: one of ${STORY_PILLARS.join(", ")}`);
  check(
    Array.isArray(p.tags) && p.tags.length >= 1 && p.tags.length <= 8 && isUnique(p.tags) &&
      p.tags.every((t) => typeof t === "string" && SLUG.test(t) && t.length <= 40),
    "tags: 1 to 8 different lower-case tags"
  );
  check(p.author_type === "agent" || p.author_type === "craig", "author_type: agent or craig");
  check(
    p.author_type === "craig" ? p.agent === null : typeof p.agent === "string" && SLUG.test(p.agent),
    "agent: the agent's slug, or null when the author is craig"
  );
  check(STREAMS.includes(p.stream as string), `stream: one of ${STREAMS.join(", ")}`);
  check(isText(p.body, 400, 200_000), "body: 400 to 200000 characters");
  if (typeof p.body === "string") errors.push(...bodyProblems(p.body));
  check(
    Array.isArray(p.evidence) && p.evidence.length >= 1 && p.evidence.length <= 500 && isUnique(p.evidence) &&
      p.evidence.every((e) => typeof e === "string" && /^sha256:[0-9a-f]{64}$/.test(e)),
    "evidence: at least one different sha256:<hash>"
  );
  const report = p.redaction_report;
  check(
    isObject(report) && report.passed === true && report.residual_matches === 0 &&
      isText(report.gate_version, 1, 100) && isObject(report.removed) &&
      Object.values(report.removed).every((n) => Number.isInteger(n) && (n as number) >= 0) &&
      Object.keys(report).every((k) => ["gate_version", "passed", "residual_matches", "removed"].includes(k)),
    "redaction_report: a passing report is required"
  );
  if (errors.length) return { ok: false, errors: errors.slice(0, 20) };

  // The status a package claims is dropped here; imports are always drafts.
  const story = Object.fromEntries(FIELDS.filter((k) => k !== "status").map((k) => [k, p[k]]));
  const hash = createHash("sha256").update(JSON.stringify(sortKeys(story))).digest("hex");
  return { ok: true, story: story as unknown as StoryPackage, hash };
}

/** What the sender must know when nothing was saved: which version is current, and whether evidence was left out. */
export function describeUnchanged(story: StoryPackage, post: AdminPost, revisions: Revision[]) {
  // The store trims titles and excerpts, and saves plain line ends.
  const words = (s: Omit<StoryPackage, "slug" | "evidence" | "redaction_report" | "stream"> & { stream: string | null }) =>
    JSON.stringify([s.title.trim(), s.excerpt.trim(), s.pillar, s.tags, s.author_type, s.agent, s.stream, s.body.replaceAll("\r\n", "\n")]);
  const sent = words(story);
  const current = revisions.find((r) => r.id === post.current_revision_id);
  const holder = [current, ...revisions].find((r) => r && words({ ...r, agent: r.agent_slug }) === sent);
  const evidenceSaved = story.evidence.every((e) => post.evidence.includes(e));
  return {
    version: holder?.revision_no ?? null,
    current_version: current?.revision_no ?? null,
    evidence_saved: evidenceSaved,
    message: [
      "Nothing was saved.",
      holder && holder === current
        ? `Version ${holder.revision_no} already holds this text and is the current version.`
        : `${holder ? `Version ${holder.revision_no}` : "An earlier version"} already holds this text, but version ${current?.revision_no} is the current one.`,
      ...(evidenceSaved ? [] : ["The package names evidence that the desk does not have; it was not saved either."]),
    ].join(" "),
  };
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map((k) => [k, sortKeys(value[k])]));
}
