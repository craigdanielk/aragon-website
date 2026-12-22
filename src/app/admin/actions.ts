"use server";

import { revalidatePath } from "next/cache";
import { cookies, draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { callStore, getPost, messageFor, missingSettings, StoreError } from "@/lib/aragon/admin-db";
import { deriveVerifier } from "@/lib/aragon/password";
import { PREVIEW_COOKIE } from "@/lib/aragon/preview";
import {
  authorizeAction, callerHash, isSameOrigin, newToken, SESSION_COOKIE, SESSION_SECONDS, type Role,
} from "@/lib/aragon/session";

export interface FormState {
  error?: string;
  saved?: string;
}

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};
const codeOf = (error: unknown) => {
  if (error instanceof StoreError) return error.code;
  console.error("Admin action failed:", error);
  return "unavailable";
};

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const failed = { error: "That email and password do not match." };
  const email = text(form, "email").trim().toLowerCase();
  const password = text(form, "password");
  if (missingSettings().length) return { error: "The review desk is closed." };
  if (!(await isSameOrigin())) return { error: messageFor("bad_origin") };
  if (!email || email.length > 254 || !password || password.length > 200) return failed;

  const token = newToken();
  try {
    const result = await callStore<{ ok: boolean; reason?: string }>("aragon_sign_in", {
      p_email: email,
      p_verifier: await deriveVerifier(email, password),
      p_token: token,
      p_ip_hash: await callerHash(),
    });
    if (!result.ok) {
      return result.reason === "locked" ? { error: "Too many attempts. Wait 15 minutes and try again." } : failed;
    }
  } catch (error) {
    return { error: messageFor(codeOf(error)) };
  }
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_SECONDS,
  });
  redirect("/admin");
}

export async function signOut(form: FormData): Promise<void> {
  try {
    const admin = await authorizeAction(form);
    await callStore("aragon_sign_out", { p_token: admin.token });
  } catch (error) {
    const code = codeOf(error);
    // Saying "signed out" while the session lives on would be a lie.
    if (code !== "no_session") redirect(`/admin?error=${code}`);
  }
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  jar.delete(PREVIEW_COOKIE);
  (await draftMode()).disable();
  redirect("/admin/login");
}

function contentFrom(form: FormData) {
  const authorType = text(form, "author_type");
  return {
    title: text(form, "title"),
    excerpt: text(form, "excerpt"),
    pillar: text(form, "pillar"),
    tags: text(form, "tags").split(",").map((t) => t.trim()).filter(Boolean),
    author_type: authorType,
    agent: authorType === "agent" ? text(form, "agent") : null,
    stream: text(form, "stream"),
    body: text(form, "body"),
    hero_image: text(form, "hero_image").trim(),
    og_image: text(form, "og_image").trim(),
    win: form.get("win") === "on",
    post_date: text(form, "post_date"),
  };
}

export async function createPost(_: FormState, form: FormData): Promise<FormState> {
  let id: string;
  try {
    const admin = await authorizeAction(form);
    id = await callStore<string>("aragon_create_post", {
      p_token: admin.token, p_slug: text(form, "slug").trim(), p_content: contentFrom(form),
    });
  } catch (error) {
    return { error: messageFor(codeOf(error)) };
  }
  redirect(`/admin/posts/${id}?done=created`);
}

export async function savePost(_: FormState, form: FormData): Promise<FormState> {
  const id = text(form, "post_id");
  try {
    const admin = await authorizeAction(form);
    const result = await callStore<{ changed: boolean; status: string }>("aragon_save_revision", {
      p_token: admin.token,
      p_post: id,
      p_expected_revision: text(form, "revision_id"),
      p_content: contentFrom(form),
      p_note: text(form, "change_note"),
    });
    if (!result.changed) return { saved: "Nothing changed, so no new version was made." };
  } catch (error) {
    return { error: messageFor(codeOf(error)) };
  }
  redirect(`/admin/posts/${id}?done=saved`);
}

const MOVES: Record<string, Role> = {
  submit: "editor", restore: "editor",
  approve: "owner", send_back: "owner", publish: "owner", unpublish: "owner", archive: "owner",
};

export async function movePost(form: FormData): Promise<void> {
  const id = text(form, "post_id");
  const action = text(form, "action");
  let outcome = `done=${action}`;
  try {
    if (!Object.hasOwn(MOVES, action)) throw new StoreError("transition_not_allowed");
    const admin = await authorizeAction(form, MOVES[action]);
    await callStore("aragon_move_post", {
      p_token: admin.token,
      p_post: id,
      p_action: action,
      p_expected_revision: text(form, "revision_id"),
      p_expected_hash: text(form, "content_hash"),
      p_note: text(form, "note"),
    });
    // Restoring counts too: it lifts the block on an MDX file with the same slug.
    const post = await getPost(id);
    if (post) refreshPublicPages(post.slug);
  } catch (error) {
    outcome = `error=${codeOf(error)}`;
  }
  redirect(`/admin/posts/${encodeURIComponent(id)}?${outcome}`);
}

function refreshPublicPages(slug: string) {
  // Posts also appear on agent pages, the brand page and beside other posts,
  // and in the page list the Aurelix Studio reads.
  revalidatePath("/", "layout");
  for (const path of [`/blog/${slug}`, "/sitemap.xml", "/api/aurelix/contract"]) revalidatePath(path);
}

export async function saveAgent(_: FormState, form: FormData): Promise<FormState> {
  try {
    const admin = await authorizeAction(form, "owner");
    await callStore("aragon_save_agent", {
      p_token: admin.token,
      p_slug: text(form, "slug").trim(),
      p_name: text(form, "name"),
      p_role: text(form, "role"),
      p_bio: text(form, "bio"),
      p_persona: text(form, "persona"),
      p_enabled: form.get("enabled") === "on",
    });
  } catch (error) {
    return { error: messageFor(codeOf(error)) };
  }
  revalidatePath("/admin/agents");
  return { saved: "Saved." };
}

export async function addMedia(_: FormState, form: FormData): Promise<FormState> {
  try {
    const admin = await authorizeAction(form);
    await callStore("aragon_add_media", {
      p_token: admin.token, p_location: text(form, "location"), p_alt: text(form, "alt"), p_kind: text(form, "kind"),
    });
  } catch (error) {
    return { error: messageFor(codeOf(error)) };
  }
  revalidatePath("/admin/media");
  return { saved: "Saved." };
}
