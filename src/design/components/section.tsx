import type { ReactNode } from "react";
import { cx } from "./cx";

/** Page width and gutters. */
export function Container({ size = "page", sectionKey, className, children }: { size?: "page" | "text"; sectionKey?: string; className?: string; children: ReactNode }) {
  return <div data-aurelix-section-key={sectionKey} className={cx("mx-auto w-full px-5 sm:px-8", size === "page" ? "max-w-page" : "max-w-[calc(var(--container-text)+4rem)]", className)}>{children}</div>;
}

export interface PageHeaderProps {
  title: ReactNode;
  children?: ReactNode;
  /** A back link or date line above the title. */
  before?: ReactNode;
  /** `display` for the front door of a section, `heading` for everything under it. */
  size?: "display" | "heading";
  className?: string;
}

export function PageHeader({ title, children, before, size = "display", className }: PageHeaderProps) {
  return (
    <header data-aurelix-section-key="intro" className={cx("grid gap-5 pt-12 pb-10 sm:pt-20 sm:pb-14", className)}>
      {before && <div className="text-small text-fg-subtle">{before}</div>}
      <h1 className={size === "display" ? "max-w-[18ch] text-[2.5rem] font-[680] leading-none tracking-[-0.03em] sm:text-display" : "max-w-[26ch] text-heading"}>
        {title}
      </h1>
      {children && <div className="max-w-[58ch] text-lead text-fg-muted">{children}</div>}
    </header>
  );
}

export interface SectionProps {
  title?: string;
  /** One or two sentences under the title. */
  intro?: ReactNode;
  /** A link beside the title, usually "All posts". */
  action?: ReactNode;
  /** `sunken` pushes a section back so its neighbours lead. */
  tone?: "canvas" | "sunken";
  id?: string;
  /** Names the section for the Aurelix Studio (src/lib/aurelix/contract.ts). Defaults to `id`. */
  sectionKey?: string;
  size?: "page" | "text";
  className?: string;
  children: ReactNode;
}

export function Section({ title, intro, action, tone = "canvas", id, sectionKey = id, size, className, children }: SectionProps) {
  return (
    <section id={id} data-aurelix-section-key={sectionKey} className={cx("py-14 sm:py-24", tone === "sunken" && "bg-sunken", className)}>
      <Container size={size}>
        {(title || action) && (
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-10">
            <div className="grid gap-3">
              {title && <h2 className="text-[1.75rem] leading-tight font-[660] tracking-[-0.022em] sm:text-heading">{title}</h2>}
              {intro && <p className="max-w-[58ch] text-body text-fg-muted">{intro}</p>}
            </div>
            {action}
          </div>
        )}
        {children}
      </Container>
    </section>
  );
}
