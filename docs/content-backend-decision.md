# Content backend: what lives where

Status: proposed, December 2026

## Decision

The Aragon site gets its own small content store and review desk. It borrows proven patterns from our Agentic CMS, and Marketing OS stays the multi-client service. We do not build a third multi-tenant platform.

## Why change

Posts were MDX files in a public repository. A draft was readable by anyone from the moment it was committed, and publishing meant a git push. Drafts now arrive privately, a person approves the exact text, and only then is it public.

## What the site takes from the Agentic CMS

The patterns, rewritten small, not the code:

| Pattern | Here |
|---|---|
| People in our own table, not the shared project's auth users | `aragon_admin_users`, roles owner and editor |
| scrypt passwords, one answer for every failed sign-in | same, and the database stores only a hash of the derived key |
| Throttling state in the database, not in server memory | `aragon_sign_in_attempts` |
| Append-only audit log naming the actor | `aragon_audit_log` |

Not taken: Puck pages, the workspace agent, leads, legal documents (the site has no use for them), and the Tiptap editor. Our posts are Markdown; a rich-text editor would rewrite the source on every save and approval is tied to the exact text. The CMS also still carries bindings to its first client.

What we do differently: the rules live in the database. Every human action carries a session the database checks itself, and an approval records the hash of the approved content. Holding the service key is not enough to publish.

## What stays in Marketing OS

Client workspaces, brand and campaign planning, social channels, scheduling, publishing receipts and results. The site never posts to social channels and never holds client content.

## How Aragon later becomes a workspace there

1. Create an Aragon workspace in Marketing OS like any client brand.
2. When a post is published here, record its address on the matching article there. Marketing OS already stores an article's published URL and uses it as the landing page for derived posts.
3. Social posts are written, approved and published in Marketing OS, linking back here.

The site stays the owner of the article text and Marketing OS the owner of the social posts, so neither holds a second editable copy.

## Choices that are easy to reverse

- Correcting a live post keeps the approved version online until the correction is approved and published.
- MDX files still work. A published database post with the same slug wins, and an unpublished one hides the file. Remove the files once the posts have moved.
- When the engine sends a changed version of a story someone has worked on, it becomes a new version waiting for review. Nothing is overwritten, no approval carries over, and a live post stays as it was. An archived post stays archived.
- Unknown agents are refused at import; add the agent in the desk first.
- One step separates "draft" from "in review", so half-finished edits are not mistaken for finished ones.
