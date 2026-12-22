import { getSupabaseClient } from "@/lib/supabase";
import type { ContentRow } from "./published";

export type PostStatus = "draft" | "in_review" | "approved" | "published" | "archived";

export interface AdminPost {
  id: string;
  slug: string;
  source: "engine" | "mdx" | "admin";
  status: PostStatus;
  current_revision_id: string;
  live_revision_id: string | null;
  evidence: string[];
  redaction_report: { gate_version?: string; removed?: Record<string, number> } | null;
  first_published_at: string | null;
  published_at: string | null;
  updated_at: string;
}

export interface Revision extends Omit<ContentRow, "slug"> {
  id: string;
  post_id: string;
  revision_no: number;
  stream: string | null;
  content_hash: string;
  change_note: string | null;
  created_by_name: string;
  created_at: string;
}

export interface Decision {
  id: number;
  revision_id: string;
  decision: "approved" | "sent_back";
  note: string | null;
  decided_by_name: string;
  decided_at: string;
}

export interface Agent {
  slug: string;
  name: string;
  role: string;
  bio: string;
  persona: string;
  enabled: boolean;
  updated_at: string;
}

export interface Media {
  id: string;
  location: string;
  alt: string;
  kind: string;
}

export interface AuditEntry {
  id: number;
  at: string;
  actor_name: string;
  action: string;
  post_id: string | null;
  detail: Record<string, unknown>;
}

/** An error the database raised on purpose, or a stand-in when it could not answer. */
export class StoreError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

const MESSAGES: Record<string, string> = {
  stale: "Someone changed this post after you opened it. Check the latest version, then try again.",
  not_approved: "This version has not been approved, so it cannot be published.",
  transition_not_allowed: "That step is not available for this post any more. The page now shows its latest state.",
  forbidden: "Only an owner can do that.",
  no_session: "You have been signed out. Sign in and try again.",
  note_required: "Write a note so the author knows what to change.",
  slug_taken: "Another post already uses that address.",
  archived: "This post is archived. Restore it to a draft before editing.",
  not_found: "That post does not exist.",
  invalid: "Some of the details are not valid. Check lengths, image addresses and dates; titles, excerpts and tags cannot contain HTML.",
  bad_origin: "The request did not come from this page. Reload and try again.",
  unavailable: "The content database did not answer. Nothing was changed; try again in a moment.",
};

export const messageFor = (code: string) => MESSAGES[code] ?? MESSAGES.unavailable;

/** Names of required settings that are missing. */
export function missingSettings(): string[] {
  return ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"].filter((name) => !process.env[name]);
}

interface DbError {
  code?: string;
  message: string;
}

function toStoreError(error: DbError): StoreError {
  const own = error.message.match(/^aragon:(\w+)$/);
  if (own) return new StoreError(own[1]);
  // Constraint violations and values that do not parse.
  if (error.code && /^(22|23)/.test(error.code)) return new StoreError("invalid");
  if (error.code && ["PGRST202", "PGRST205", "42P01", "42883"].includes(error.code)) return new StoreError("not_set_up");
  console.error("Content store error:", error.code, error.message);
  return new StoreError("unavailable");
}

function client() {
  const db = getSupabaseClient();
  if (!db) throw new StoreError("unavailable");
  return db;
}

export async function callStore<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args).abortSignal(AbortSignal.timeout(10_000));
  if (error) throw toStoreError(error);
  return data as T;
}

async function read<T>(query: PromiseLike<{ data: unknown; error: DbError | null }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw toStoreError(error);
  return data as T;
}

const LIST_COLUMNS = "id, revision_no, title, author_type, agent_slug, pillar, created_by_name, created_at";

export async function listPosts(): Promise<(AdminPost & { revision: Revision })[]> {
  const posts = await read<AdminPost[]>(
    client().from("aragon_posts").select("*").order("updated_at", { ascending: false }).limit(500)
  );
  const revisions: Revision[] = [];
  // Ids travel in the address, so ask in batches.
  for (let i = 0; i < posts.length; i += 100) {
    const ids = posts.slice(i, i + 100).map((p) => p.current_revision_id);
    revisions.push(
      ...(await read<Revision[]>(client().from("aragon_post_revisions").select(LIST_COLUMNS).in("id", ids)))
    );
  }
  const byId = new Map(revisions.map((r) => [r.id, r]));
  return posts.flatMap((p) => {
    const revision = byId.get(p.current_revision_id);
    return revision ? [{ ...p, revision }] : [];
  });
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function getPost(id: string): Promise<AdminPost | null> {
  if (!UUID.test(id)) return null;
  return read(client().from("aragon_posts").select("*").eq("id", id).maybeSingle());
}

export async function getPostBySlug(slug: string): Promise<AdminPost | null> {
  return read(client().from("aragon_posts").select("*").eq("slug", slug).maybeSingle());
}

export async function getRevision(id: string): Promise<Revision> {
  return read(client().from("aragon_post_revisions").select("*").eq("id", id).single());
}

export async function listRevisions(postId: string): Promise<Revision[]> {
  return read(
    client().from("aragon_post_revisions").select("*").eq("post_id", postId).order("revision_no", { ascending: false }).limit(100)
  );
}

export async function listDecisions(postId: string): Promise<Decision[]> {
  return read(client().from("aragon_post_decisions").select("*").eq("post_id", postId).order("id", { ascending: false }).limit(100));
}

export async function listAgents(): Promise<Agent[]> {
  return read(client().from("aragon_agents").select("*").order("name"));
}

export async function listMedia(): Promise<Media[]> {
  return read(client().from("aragon_media").select("*").order("created_at", { ascending: false }).limit(500));
}

export async function listAudit(): Promise<AuditEntry[]> {
  return read(client().from("aragon_audit_log").select("*").order("id", { ascending: false }).limit(200));
}
