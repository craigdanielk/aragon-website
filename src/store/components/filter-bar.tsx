"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { cx } from "@/design/components/cx";

interface Choice {
  value: string;
  label: string;
}
export interface FilterGroup {
  name: string;
  label: string;
  value: string;
  /** The choice that means "no filter". */
  any: string;
  options: Choice[];
}

/** An ordinary GET form, so it works before or without JavaScript. With it, a choice applies at once. */
export function FilterBar({ groups, summary }: { groups: FilterGroup[]; summary: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const active = groups.some((g) => g.name !== "sort" && g.value);

  function apply(form: HTMLFormElement) {
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (typeof v === "string" && v) params.set(k, v);
    const query = params.toString();
    start(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  return (
    <form
      method="get"
      action={pathname}
      aria-label="Filter and sort"
      onChange={(e) => apply(e.currentTarget)}
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      className="flex flex-wrap items-center gap-x-2 gap-y-3 border-y border-contour py-3"
    >
      {groups.map((g) => (
        <label key={g.name} className={cx("relative inline-flex items-center", g.name === "sort" && "sm:order-last")}>
          <span className="sr-only">{g.label}</span>
          <select
            key={g.value}
            name={g.name}
            defaultValue={g.value}
            className={cx(
              "h-10 max-w-44 cursor-pointer appearance-none truncate rounded-control border bg-raised pr-8 pl-3 text-small text-fg transition-colors duration-quick hover:bg-sunken",
              g.value && g.name !== "sort" ? "border-contour font-medium" : "border-line-strong",
            )}
          >
            <option value="">{g.any}</option>
            {g.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-3 size-3 text-fg-muted" aria-hidden="true">
            <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </label>
      ))}
      <noscript>
        <button className="h-10 rounded-control bg-accent-fill px-4 text-small font-medium text-on-accent">Apply</button>
      </noscript>
      {active && (
        <button type="button" onClick={() => start(() => router.replace(pathname, { scroll: false }))} className="h-10 rounded-control px-3 text-small text-fg-muted underline-offset-4 hover:text-fg hover:underline">
          Clear
        </button>
      )}
      <p aria-live="polite" className={cx("text-small text-fg-muted transition-opacity duration-quick sm:ml-auto sm:pr-3 max-sm:w-full", pending && "opacity-50")}>{summary}</p>
    </form>
  );
}
