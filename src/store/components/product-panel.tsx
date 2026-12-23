"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/** Where the visitor pressed, so the panel can grow out of the tile they chose. */
let press = { x: 0.5, y: 0.5 };
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", (e) => {
    press = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight };
  }, { passive: true });
}

/** Native dialog: traps focus, closes on Escape, and gives focus back to the tile. */
export function ProductPanel({ href, labelledBy, children }: { href: string; labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const here = usePathname() === href;

  useEffect(() => {
    const el = ref.current;
    if (!here || !el || el.open) return;
    el.style.transformOrigin = `${press.x * 100}% ${press.y * 100}%`;
    el.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [here]);

  // The slot keeps its last page after a link inside the panel is followed.
  if (!here) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={() => router.back()}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-canvas text-fg shadow-overlay backdrop:bg-scrim open:animate-unfold sm:h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)] sm:max-w-page sm:rounded-frame sm:border sm:border-contour"
    >
      <div className="grid h-full grid-rows-[auto_1fr]">
        <div className="flex h-14 items-center justify-between gap-4 border-b border-contour px-5 sm:px-8">
          {/* A plain link on purpose: it leaves the panel and loads the full page. */}
          <a href={href} className="text-small text-fg-muted underline-offset-4 hover:text-fg hover:underline">Open the full page</a>
          <button type="button" autoFocus onClick={() => ref.current?.close()} className="-mr-2 grid size-10 place-items-center rounded-control hover:bg-sunken" aria-label="Close">
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </dialog>
  );
}
