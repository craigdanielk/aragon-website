"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx";

const item =
  "inline-flex h-9 shrink-0 items-center gap-2 rounded-control px-3 text-small transition-colors duration-quick";
const on = "bg-accent-fill text-on-accent font-medium";
const off = "text-fg-muted hover:text-fg hover:bg-sunken";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  content: ReactNode;
}

/** Swaps panels in place. Arrow keys, Home and End move between tabs. */
export function Tabs({ items, label, defaultId }: { items: TabItem[]; label: string; defaultId?: string }) {
  const [active, setActive] = useState(defaultId ?? items[0]?.id);
  const base = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKeyDown(e: KeyboardEvent) {
    const i = items.findIndex((t) => t.id === active);
    const next =
      e.key === "ArrowRight" ? (i + 1) % items.length
      : e.key === "ArrowLeft" ? (i - 1 + items.length) % items.length
      : e.key === "Home" ? 0
      : e.key === "End" ? items.length - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(items[next].id);
    refs.current[items[next].id]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex flex-wrap gap-1">
        {items.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-controls={`${base}-panel-${t.id}`}
            aria-selected={t.id === active}
            tabIndex={t.id === active ? 0 : -1}
            onClick={() => setActive(t.id)}
            className={cx(item, t.id === active ? on : off)}
          >
            {t.label}
            {t.count !== undefined && <span className="tabular-nums">{t.count}</span>}
          </button>
        ))}
      </div>
      {items.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${base}-panel-${t.id}`}
          aria-labelledby={`${base}-tab-${t.id}`}
          hidden={t.id !== active}
          tabIndex={0}
          className="pt-4"
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}

export interface FilterOption {
  label: string;
  href: string;
  active: boolean;
  count?: number;
}

/** Filters a list through the URL, so a filtered view can be shared and works without JavaScript. */
export function FilterLinks({ label, options }: { label: string; options: FilterOption[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-1">
        {options.map((o) => (
          <li key={o.label}>
            <Link href={o.href} scroll={false} aria-current={o.active ? "true" : undefined} className={cx(item, o.active ? on : off)}>
              {o.label}
              {o.count !== undefined && <span className="tabular-nums">{o.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The same control for in-page state. */
export function FilterButtons<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx(item, o.value === value ? on : off)}
        >
          {o.label}
          {o.count !== undefined && <span className="tabular-nums">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
