/**
 * Runs before first paint, so the page never flashes the wrong theme.
 * Paper is the default. A visitor who picks dark keeps it.
 *
 * Kept out of theme.tsx on purpose. That file is "use client", so there this string would
 * be a reference the browser has to fetch: the root layout then waits for a script half way
 * through starting up, and React throws the page away and redraws it (a "hydration" error).
 */
export const themeScript =
  "try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}";
