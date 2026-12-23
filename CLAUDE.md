# CLAUDE.md — aragon-website

## What This Repo Is
Personal/agency website for ARAGON — Craig's content pipeline and AI consulting practice. Marketing site with blog, case studies, and service pages.

## Tech Stack
- Next.js 16 (App Router) with TypeScript
- React 19, Tailwind CSS 4
- MDX for blog/content (gray-matter, remark-gfm, rehype-highlight)
- Deployed on Vercel

## How to Run
```bash
npm install
npm run dev      # local dev server
npm run build    # production build
npm run lint     # eslint
```

## Key Files
- `src/app/` — App Router pages: about, blog, builds, consultation, architecture, conversations, api
- `src/design/` — Design tokens and component library (see Design system below)
- `src/components/` — Site-specific pieces built from the library (crew line-up, post article)
- `src/lib/` — Shared utilities
- `content/blog/` — Blog posts (MDX/markdown with frontmatter)
- `content/conversations/` — Conversation content
- `public/` — Static assets
- `next.config.ts` — Next.js config
- `globals.css` — Global styles (Tailwind)

## Content store and review desk
- `docs/content-backend-decision.md` — why it is built this way
- `supabase/migrations/*_aragon_*.sql` — tables, rules and functions; rollbacks in `supabase/rollbacks/`. The database is shared, so run these files by hand; do not `supabase db push`
- `src/lib/aragon/` — sessions, store access, import checks; `src/app/admin/` — the review desk
- `src/lib/content.ts` — published database posts merged with the MDX files; MDX alone when the database is unavailable
- `POST /api/import/stories` — story packages from the content engine, always saved as drafts
- Settings: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ARAGON_IMPORT_SECRET` (32+ characters)
- `node scripts/create-admin.mjs` prints the SQL for an account; `node scripts/import-mdx.mjs` moves the MDX posts (dry run by default)
- Tests: `npm test`, `npm run test:db` (needs local Postgres tools), `npm run test:e2e` (also PostgREST and Playwright; ports 4312-4316, or five from `ARAGON_TEST_PORT`)
- Do not commit drafts to `content/blog`: this repository is public

## Aurelix Studio
The Studio (`https://aurelix-board.vercel.app`) shows every public page of this site on one canvas.
- `src/lib/site-pages.ts` lists every public page once, with its sections. The sitemap and the Studio's page list (`/api/aurelix/contract`) both come from it
- To add a page: add its entry there, and put `{...studioSection("key")}` on each section, in the same order. `Section` with an `id` and `PageHeader` (key `intro`) mark themselves. `npm test` fails if a page has no entry; `npm run test:e2e` compares the sections with the real page
- `src/lib/aurelix/bridge.ts` reports size and sections to the Studio. It starts only when the page directly around this one is the Studio
- `next.config.ts` lets only this site and the Studio frame public pages, and nobody frame `/admin`
- `tools/source-tagger.cjs` marks elements with their source line under `next dev`, never in a build
- To use a Studio on your own machine, set `AURELIX_LOCAL_STUDIO=http://localhost:<port>`; it is ignored on Vercel
- Use `var(--screen-h)` instead of `100vh`: inside the Studio a frame is as tall as its page

## Known Gotchas
- Uses Next.js 16 (bleeding edge) — check compatibility before adding packages
- Content lives in `content/` at project root, not in `src/`
- Remote: https://github.com/craigdanielk/aragon-website.git

<!-- NeuroLink:auto-generated -->
## NeuroLink Context (auto-generated 2026-04-17)

**What**: This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

**Git State**: branch `main`, last commit: 6448eb6 content: publish 6 new tech-strategy blogs from aragon-engine (5 days ago)
**Remote**: https://github.com/craigdanielk/aragon-website.git
**Open GitHub issues**: 3

**North Star**: APQC 3.0 — Market and Sell Products and Services

<!-- /NeuroLink -->

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

This project is indexed by GitNexus as **aragon-website** (638 symbols, 939 relationships, 28 execution flows). Use the GitNexus MCP tools to understand code, assess impact, and navigate safely.

> If any GitNexus tool warns the index is stale, run `npx gitnexus analyze` in terminal first.

## Always Do

- **MUST run impact analysis before editing any symbol.** Before modifying a function, class, or method, run `gitnexus_impact({target: "symbolName", direction: "upstream"})` and report the blast radius (direct callers, affected processes, risk level) to the user.
- **MUST run `gitnexus_detect_changes()` before committing** to verify your changes only affect expected symbols and execution flows.
- **MUST warn the user** if impact analysis returns HIGH or CRITICAL risk before proceeding with edits.
- When exploring unfamiliar code, use `gitnexus_query({query: "concept"})` to find execution flows instead of grepping. It returns process-grouped results ranked by relevance.
- When you need full context on a specific symbol — callers, callees, which execution flows it participates in — use `gitnexus_context({name: "symbolName"})`.

## When Debugging

1. `gitnexus_query({query: "<error or symptom>"})` — find execution flows related to the issue
2. `gitnexus_context({name: "<suspect function>"})` — see all callers, callees, and process participation
3. `READ gitnexus://repo/aragon-website/process/{processName}` — trace the full execution flow step by step
4. For regressions: `gitnexus_detect_changes({scope: "compare", base_ref: "main"})` — see what your branch changed

## When Refactoring

- **Renaming**: MUST use `gitnexus_rename({symbol_name: "old", new_name: "new", dry_run: true})` first. Review the preview — graph edits are safe, text_search edits need manual review. Then run with `dry_run: false`.
- **Extracting/Splitting**: MUST run `gitnexus_context({name: "target"})` to see all incoming/outgoing refs, then `gitnexus_impact({target: "target", direction: "upstream"})` to find all external callers before moving code.
- After any refactor: run `gitnexus_detect_changes({scope: "all"})` to verify only expected files changed.

## Never Do

- NEVER edit a function, class, or method without first running `gitnexus_impact` on it.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis.
- NEVER rename symbols with find-and-replace — use `gitnexus_rename` which understands the call graph.
- NEVER commit changes without running `gitnexus_detect_changes()` to check affected scope.

## Tools Quick Reference

| Tool | When to use | Command |
|------|-------------|---------|
| `query` | Find code by concept | `gitnexus_query({query: "auth validation"})` |
| `context` | 360-degree view of one symbol | `gitnexus_context({name: "validateUser"})` |
| `impact` | Blast radius before editing | `gitnexus_impact({target: "X", direction: "upstream"})` |
| `detect_changes` | Pre-commit scope check | `gitnexus_detect_changes({scope: "staged"})` |
| `rename` | Safe multi-file rename | `gitnexus_rename({symbol_name: "old", new_name: "new", dry_run: true})` |
| `cypher` | Custom graph queries | `gitnexus_cypher({query: "MATCH ..."})` |

## Impact Risk Levels

| Depth | Meaning | Action |
|-------|---------|--------|
| d=1 | WILL BREAK — direct callers/importers | MUST update these |
| d=2 | LIKELY AFFECTED — indirect deps | Should test |
| d=3 | MAY NEED TESTING — transitive | Test if critical path |

## Resources

| Resource | Use for |
|----------|---------|
| `gitnexus://repo/aragon-website/context` | Codebase overview, check index freshness |
| `gitnexus://repo/aragon-website/clusters` | All functional areas |
| `gitnexus://repo/aragon-website/processes` | All execution flows |
| `gitnexus://repo/aragon-website/process/{name}` | Step-by-step execution trace |

## Self-Check Before Finishing

Before completing any code modification task, verify:
1. `gitnexus_impact` was run for all modified symbols
2. No HIGH/CRITICAL risk warnings were ignored
3. `gitnexus_detect_changes()` confirms changes match expected scope
4. All d=1 (WILL BREAK) dependents were updated

## Keeping the Index Fresh

After committing code changes, the GitNexus index becomes stale. Re-run analyze to update it:

```bash
npx gitnexus analyze
```

If the index previously included embeddings, preserve them by adding `--embeddings`:

```bash
npx gitnexus analyze --embeddings
```

To check whether embeddings exist, inspect `.gitnexus/meta.json` — the `stats.embeddings` field shows the count (0 means no embeddings). **Running analyze without `--embeddings` will delete any previously generated embeddings.**

> Claude Code users: A PostToolUse hook handles this automatically after `git commit` and `git merge`.

## CLI

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->

## Design system

The site is the source of the ARAGON brand. See it at `/brand`.

- **Tokens:** edit `src/design/tokens/index.ts`, then run `npm run design:build`. It writes `tokens.css` and
  `public/brand/aragon-tokens.json`. Never edit those two by hand.
- **Components:** import from `@/design/components`. Add new ones there and show them on `/brand`.
- **Colour:** use token classes (`bg-raised`, `text-fg-muted`, `border-line`). `npm run check:design` runs with
  `npm run lint` and fails on hardcoded colours, stale generated files, and contrast below AA.
- **Crests:** `<Mon id="slug" />` draws the crest of an agent or collection (`src/design/components/mon.tsx`). Every agent
  needs one, and the design check fails without it.
- **Seal red** (`bg-seal`, `fill-seal`) is only for the stamp on work that was opened and found live. Everything else is ink.
- **Contour** (`border-contour`) goes around things you can open.
- **Posts by agent:** set `agent: slug` in frontmatter. Without it, tags decide.
- **Theme:** the `dark` class on `<html>` is the only switch. A saved choice wins, otherwise light.

## The store

The public site is laid out like a Shopify store. It has no prices, stock, reviews or cart, and never should.

- **Projects:** `src/store/projects.ts`. A project is `live` only if somebody opened it; update `CHECKED_ON` when you recheck.
  Apps behind a login show a plate, never their login screen.
- **Tools and logos:** `src/store/tools.ts`, then `npm run logos:build`. Record every new logo's source and licence in
  `docs/LOGOS.md`. No official mark, or terms that ask for permission: show the name as text. Never draw one.
- **Collections, filters, search:** `src/store/collections.ts`, `filter.ts`, `rank.ts`. Filters live in the address.
- **Post covers:** `src/store/components/post-cover.tsx` draws one from each post's address and section count. Nothing to upload.
- **Product panel:** `src/app/@modal/(.)products/[slug]` opens a tile over the page. The same address opened directly is the full page.
- **Names that must not appear:** `tests/unit/exclusions.test.mjs` keeps hashes of them. This repository is public, so never
  write one down, not even in a comment.
