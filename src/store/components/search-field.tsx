import type { ComponentPropsWithRef } from "react";

export function SearchField(props: ComponentPropsWithRef<"input">) {
  return (
    <span className="relative flex flex-1 items-center">
      <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-4 size-4 text-fg-muted" aria-hidden="true">
        <path d="M8.75 14.5a5.75 5.75 0 1 0 0-11.5 5.75 5.75 0 0 0 0 11.5ZM13 13l4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <input
        type="search"
        name="q"
        aria-label="Search the store"
        placeholder="Project, post, agent or tool"
        maxLength={100}
        autoComplete="off"
        className="h-12 w-full rounded-control border border-line-control bg-raised pr-4 pl-11 text-body placeholder:text-fg-subtle [&::-webkit-search-cancel-button]:appearance-none"
        {...props}
      />
    </span>
  );
}
