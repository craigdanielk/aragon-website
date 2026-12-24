import { NextResponse } from "next/server";
import { callStore, getPostBySlug, listRevisions, missingSettings, StoreError } from "@/lib/aragon/admin-db";
import { sameSecret } from "@/lib/aragon/session";
import { describeUnchanged, PACKAGE_MAX_BYTES, parseStoryPackage } from "@/lib/aragon/story-package";
import { readJson } from "@/lib/server/request-guard";

const MIN_SECRET_LENGTH = 32;

const reply = (status: number, body: Record<string, unknown>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Takes one story package from the content engine. It is never
 * published or approved here, whatever status it claims. */
export async function POST(request: Request) {
  const secret = process.env.ARAGON_IMPORT_SECRET ?? "";
  if (secret.length < MIN_SECRET_LENGTH || missingSettings().length) {
    return reply(503, { error: "Imports are not configured" });
  }
  const given = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1] ?? "";
  if (!sameSecret(given, secret)) return reply(401, { error: "Not authorised" });

  const body = await readJson(request, PACKAGE_MAX_BYTES);
  if (!body.ok) return reply(body.status, { error: body.error });
  const parsed = parseStoryPackage(body.value);
  if (!parsed.ok) return reply(422, { error: "The package was refused", details: parsed.errors });

  try {
    const result = await callStore<{ result: string; status: string }>("aragon_import_story", {
      p_package: parsed.story,
      p_package_hash: parsed.hash,
    });
    const answer = { result: result.result, slug: parsed.story.slug, status: result.status };
    if (result.result === "unchanged") {
      const post = await getPostBySlug(parsed.story.slug);
      if (!post) throw new StoreError("unavailable");
      return reply(200, { ...answer, ...describeUnchanged(parsed.story, post, await listRevisions(post.id)) });
    }
    return reply(result.result === "created" ? 201 : 200, answer);
  } catch (error) {
    const code = error instanceof StoreError ? error.code : "unavailable";
    if (code === "slug_taken") {
      return reply(409, { error: "This slug belongs to a post that did not come from the content engine" });
    }
    if (code === "unknown_agent") return reply(422, { error: "The package was refused", details: ["agent: not a known, enabled agent"] });
    if (code === "invalid" || code === "redaction_not_passed") return reply(422, { error: "The package was refused" });
    return reply(503, { error: "The content store is not available" });
  }
}
