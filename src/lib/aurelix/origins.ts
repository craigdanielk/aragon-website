/** The one site, besides this one, that may frame these pages and talk to them. */
export const STUDIO_ORIGIN = "https://aurelix-board.vercel.app";

/**
 * Origins allowed to frame public pages. A developer can add their own machine
 * with AURELIX_LOCAL_STUDIO=http://localhost:3000; anything that is not a local
 * address is ignored, and so is the whole setting on Vercel.
 */
export function studioOrigins(env: Record<string, string | undefined>): string[] {
  const local = env.AURELIX_LOCAL_STUDIO ?? "";
  const allowed = !env.VERCEL && /^http:\/\/(localhost|127\.0\.0\.1):\d{2,5}$/.test(local);
  return allowed ? [STUDIO_ORIGIN, local] : [STUDIO_ORIGIN];
}

/** The framing page's origin, or null when this page is not framed or it cannot be told. */
export function parentOrigin(win: Window): string | null {
  if (win.parent === win) return null;
  const ancestors = win.location.ancestorOrigins;
  if (ancestors) return ancestors[0] ?? null;
  // Browsers without ancestorOrigins.
  try {
    return new URL(win.document.referrer).origin;
  } catch {
    return null;
  }
}

/** The Studio's origin when it is the page directly around this one, else null. */
export function framingStudio(win: Window, origins: readonly string[]): string | null {
  const parent = parentOrigin(win);
  return parent !== null && origins.includes(parent) ? parent : null;
}
