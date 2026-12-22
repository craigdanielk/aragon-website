"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

/**
 * Runs before first paint, so the page never flashes the wrong theme.
 * A saved choice wins; otherwise the visitor's system setting decides.
 */
export const themeScript =
  "try{var t=localStorage.getItem('theme');if(t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.classList.add('dark')}catch(e){}";

const read = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/** The html element's class is the only copy of the theme, so nothing can get out of step with it. */
export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "dark");
  function toggle() {
    const next: Theme = read() === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private browsing: the choice lasts until the page closes.
    }
  }
  return { theme, toggle };
}

export function ThemeToggle() {
  const { toggle } = useTheme();
  // If React has to redraw the whole page, it replaces the html element and the
  // class themeScript put there. This puts it back before anything is painted.
  useLayoutEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {
      // Private browsing: fall back to the system setting.
    }
    const dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  }, []);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark"
      className="grid size-10 place-items-center rounded-control text-fg-muted transition-colors duration-quick hover:bg-sunken hover:text-fg"
    >
      <svg viewBox="0 0 20 20" className="size-[1.125rem]" aria-hidden="true">
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
      </svg>
    </button>
  );
}
