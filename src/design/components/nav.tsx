"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ButtonLink } from "./button";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme";
import { cx } from "./cx";
import { studioSection } from "@/lib/aurelix/section";

export interface NavItem {
  href: string;
  label: string;
}

export interface NavProps {
  items: NavItem[];
  action?: NavItem;
  homeLabel?: string;
}

/** Sits back so the page leads. The current page is marked by weight and a bar, not by colour alone. */
export function Nav({ items, action, homeLabel = "ARAGON, home" }: NavProps) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const open = openOn === pathname; // following a link closes the menu
  const current = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      {...studioSection("site-header")}
      className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpenOn(null);
        menuButton.current?.focus();
      }}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-control focus:bg-overlay focus:px-4 focus:py-2 focus:shadow-overlay">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label={homeLabel} className="flex items-center rounded-control text-body">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current(item.href) ? "page" : undefined}
                  className={cx(
                    "relative flex h-16 items-center text-small transition-colors duration-quick",
                    current(item.href)
                      ? "font-semibold text-fg after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent"
                      : "text-fg-muted hover:text-fg",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {action && (
            <ButtonLink href={action.href} variant="secondary" className="max-md:hidden">
              {action.label}
            </ButtonLink>
          )}
          <button
            ref={menuButton}
            type="button"
            className="grid size-10 place-items-center rounded-control text-fg hover:bg-sunken md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
              <path d={open ? "M4 4l12 12M16 4L4 16" : "M3 6h14M3 14h14"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full bg-overlay p-5 shadow-overlay md:hidden"
      >
        <nav aria-label="Main">
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current(item.href) ? "page" : undefined}
                  onClick={() => setOpenOn(null)}
                  className={cx("flex h-12 items-center text-lead", current(item.href) ? "font-semibold text-accent" : "text-fg")}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {action && (
          <ButtonLink href={action.href} size="lg" className="mt-4 w-full" onClick={() => setOpenOn(null)}>
            {action.label}
          </ButtonLink>
        )}
      </div>
    </header>
  );
}
