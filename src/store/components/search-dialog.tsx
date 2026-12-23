"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useRef, useState } from "react";
import { rank, type Searchable } from "../rank";
import { SearchField } from "./search-field";

interface Entry extends Searchable {
  kind: string;
  id: string;
  line: string;
  href: string;
  group: string;
}

/** The magnifier in the header. Without JavaScript it is a link to the search page. */
export function SearchButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [index, setIndex] = useState<Entry[] | "failed" | null>(null);
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const results = Array.isArray(index) ? rank(index, deferred) : [];

  async function load() {
    if (Array.isArray(index)) return;
    try {
      const res = await fetch("/api/search");
      if (!res.ok) throw new Error(String(res.status));
      setIndex(await res.json());
    } catch {
      // Pressing Enter still searches on the server.
      setIndex("failed");
    }
  }
  const close = () => dialog.current?.close();

  return (
    <>
      <Link
        href="/search"
        aria-label="Search"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey) return;
          e.preventDefault();
          void load();
          dialog.current?.showModal();
        }}
        className="grid size-10 place-items-center rounded-control text-fg transition-colors duration-quick hover:bg-sunken"
      >
        <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
          <path d="M8.75 14.5a5.75 5.75 0 1 0 0-11.5 5.75 5.75 0 0 0 0 11.5ZM13 13l4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </Link>
      <dialog
        ref={dialog}
        aria-label="Search"
        onClose={() => setQuery("")}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="mx-auto mt-4 w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-frame border border-contour bg-overlay text-fg shadow-overlay backdrop:bg-scrim open:animate-toast sm:mt-24"
      >
        <form
          action="/search"
          role="search"
          className="flex gap-2 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!query.trim()) return;
            const to = `/search?q=${encodeURIComponent(query.trim())}`;
            close();
            router.push(to);
          }}
        >
          <SearchField value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="button" onClick={close} className="h-12 rounded-control px-3 text-small text-fg-muted hover:bg-sunken hover:text-fg">Close</button>
        </form>
        {query.trim() && (
          <div className="border-t border-line" aria-live="polite">
            {results.length > 0 ? (
              <ul className="max-h-[60dvh] overflow-y-auto p-2">
                {results.slice(0, 8).map((r) => (
                  <li key={`${r.kind}-${r.id}`}>
                    <Link href={r.href} onClick={close} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 rounded-control px-3 py-2.5 hover:bg-sunken">
                      <span className="truncate font-medium">{r.name}</span>
                      <span className="text-meta text-fg-subtle">{r.group}</span>
                      <span className="col-span-2 truncate text-small text-fg-muted">{r.line}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-small text-fg-muted">
                {index === null ? "Loading" : index === "failed" ? "The quick list did not load. Press Enter to search anyway." : "Nothing on the wall matches that."}
              </p>
            )}
            {results.length > 8 && (
              <Link href={`/search?q=${encodeURIComponent(query.trim())}`} onClick={close} className="block border-t border-line px-5 py-3 text-small font-medium underline-offset-4 hover:underline">
                See all {results.length} matches
              </Link>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
