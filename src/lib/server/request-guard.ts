type JsonResult = { ok: true; value: unknown } | { ok: false; status: number; error: string };

/** Reads a JSON body, giving up as soon as it is larger than allowed. */
export async function readJson(request: Request, maxBytes: number): Promise<JsonResult> {
  const tooLarge = { ok: false as const, status: 413, error: "The request is too large" };
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) return tooLarge;
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return tooLarge;
    }
    chunks.push(value);
  }
  try {
    return { ok: true, value: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { ok: false, status: 400, error: "The request is not valid JSON" };
  }
}

const hits = new Map<string, number[]>();

/**
 * Slows down repeated calls from one address. Counts live in this server's
 * memory, so this blunts casual abuse only; hard limits belong in the firewall.
 */
export function isRateLimited(request: Request, name: string, max: number, windowMs = 10 * 60_000): boolean {
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const key = `${name}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
  if (recent.length >= max) return true;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, at] of hits) if (now - at[at.length - 1] > windowMs) hits.delete(k);
  return false;
}

/** Refuses browser calls made by other sites. */
export function isForeignOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return !URL.canParse(origin) || new URL(origin).host !== host;
}

export const isEmail = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);

/** Trims to a string of at most max characters; anything else becomes "". */
export const clip = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
