import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { callStore, missingSettings, StoreError } from "./admin-db";

// __Host- makes the browser insist on Secure, this exact host and path "/".
export const SESSION_COOKIE = "__Host-aragon_admin";
export const SESSION_SECONDS = 12 * 60 * 60;

export type Role = "owner" | "editor";

export interface Admin {
  id: string;
  email: string;
  name: string;
  role: Role;
  token: string;
}

type AdminState =
  | { state: "in"; admin: Admin }
  | { state: "out" }
  | { state: "closed"; reason: string };

/** Who is signed in, asked of the database on every request. */
export const adminState = cache(async (): Promise<AdminState> => {
  const missing = missingSettings();
  if (missing.length) {
    return { state: "closed", reason: `Missing settings: ${missing.join(", ")}.` };
  }
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  try {
    const who = await callStore<Omit<Admin, "token"> | null>("aragon_whoami", { p_token: token });
    return who ? { state: "in", admin: { ...who, token } } : { state: "out" };
  } catch (error) {
    const notSetUp = error instanceof StoreError && error.code === "not_set_up";
    return {
      state: "closed",
      reason: notSetUp ? "The content tables have not been created yet." : "The content database is not answering.",
    };
  }
});

/** For pages: the signed-in person, or off to the sign-in page. */
export async function requireAdmin(role: Role = "editor"): Promise<Admin> {
  const current = await adminState();
  if (current.state !== "in") redirect("/admin/login");
  if (role === "owner" && current.admin.role !== "owner") redirect("/admin?error=forbidden");
  return current.admin;
}

export const newToken = () => randomBytes(32).toString("base64url");

/** Tied to the session, so it is worthless with any other. */
export const formToken = (token: string) => createHmac("sha256", token).update("aragon-admin-form").digest("base64url");

export function sameSecret(a: string, b: string): boolean {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** True only when the browser says the request came from this site. */
export async function isSameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host || !URL.canParse(origin)) return false;
  return new URL(origin).host === host;
}

/** For actions: checks origin, form token, session and role. Throws StoreError. */
export async function authorizeAction(form: FormData, role: Role = "editor"): Promise<Admin> {
  if (!(await isSameOrigin())) throw new StoreError("bad_origin");
  const current = await adminState();
  if (current.state === "closed") throw new StoreError("unavailable");
  if (current.state === "out") throw new StoreError("no_session");
  const given = form.get("form_token");
  if (typeof given !== "string" || !sameSecret(given, formToken(current.admin.token))) throw new StoreError("bad_origin");
  if (role === "owner" && current.admin.role !== "owner") throw new StoreError("forbidden");
  return current.admin;
}

/** The caller's address, hashed: enough to count attempts, not to identify. */
export async function callerHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHash("sha256").update(`aragon-sign-in:${ip}`).digest("hex");
}
