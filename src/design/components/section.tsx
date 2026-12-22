import type { ReactNode } from "react";
import { studioSection } from "@/lib/aurelix/section";
import { cx } from "./cx";

/** What {...studioSection("key")} adds. */
type StudioProps = Partial<ReturnType<typeof studioSection>>;

/** Page width and gutters. */
export function Container({ size = "page", className, children, ...section }: { size?: "page" | "text"; className?: string; children: ReactNode } & StudioProps) {
  return <div {...section} className={cx("mx-auto w-full px-5 sm:px-8", size === "page" ? "max-w-page" : "max-w-[calc(var(--container-text)+4rem)]", className)}>{children}</div>;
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
    <header {...studioSection("intro")} className={cx("grid gap-5 pt-12 pb-10 sm:pt-20 sm:pb-14", className)}>
      {before && <div className="text-small text-fg-subtle">{before}</div>}
      <h1 className={size === "display" ? "max-w-[18ch] text-[2.5rem] font-[680] leading-none tracking-[-0.03em] sm:text-display" : "max-w-[26ch] text-heading"}>
        {title}
      </h1>
      {children && <div className="max-w-[58ch] text-lead text-fg-muted">{children}</div>}
    </header>
  );
}

export interface SectionProps extends StudioProps {
  title?: string;
  /** One or two sentences under the title. */
  intro?: ReactNode;
  /** A link beside the title, usually "All posts". */
  action?: ReactNode;
  /** `sunken` pushes a section back so its neighbours lead. */
  tone?: "canvas" | "sunken";
  /** Also its key on the Studio canvas, unless studioSection() gives another. */
  id?: string;
  size?: "page" | "text";
  className?: string;
  children: ReactNode;
}

export function Section({ title, intro, action, tone = "canvas", id, size, className, children, ...section }: SectionProps) {
  return (
    <section id={id} {...(id && studioSection(id))} {...section} className={cx("py-14 sm:py-24", tone === "sunken" && "bg-sunken", className)}>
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
