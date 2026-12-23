import type { ReactNode } from "react";
import { cx } from "./cx";

/** Long-form text. Serif to read, sans for headings, mono for code. `sm` is for chat and side notes. */
export function Prose({ size = "article", className, children }: { size?: "article" | "sm"; className?: string; children: ReactNode }) {
  return (
    <div
      className={cx(
        "prose max-w-none",
        size === "article"
          ? "font-serif text-[1.125rem] leading-[1.65] sm:text-[1.25rem] sm:leading-[1.6] prose-p:my-[1.1em] prose-li:my-[0.35em]"
          : "text-body leading-relaxed prose-p:my-3 prose-li:my-1",
        "prose-headings:font-sans prose-headings:tracking-[-0.03em] prose-headings:leading-tight",
        "prose-h1:text-[1.75rem] prose-h1:font-semibold prose-h2:text-[1.75rem] prose-h2:font-semibold prose-h2:mt-[1.8em] prose-h2:mb-[0.6em]",
        "prose-h3:text-title prose-h3:font-semibold prose-h4:text-lead prose-h4:font-semibold",
        "prose-a:decoration-1 prose-a:underline-offset-[0.2em] prose-a:decoration-accent/40 prose-a:font-normal hover:prose-a:decoration-accent",
        "prose-code:font-mono prose-code:text-[0.8em] prose-code:font-normal prose-code:bg-sunken prose-code:rounded-control prose-code:px-[0.35em] prose-code:py-[0.15em]",
        "prose-code:before:content-none prose-code:after:content-none",
        "prose-pre:rounded-panel prose-pre:border prose-pre:border-line-strong prose-pre:bg-raised prose-pre:p-5 prose-pre:text-small prose-pre:leading-[1.65] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-small",
        "prose-blockquote:not-italic prose-blockquote:font-normal prose-blockquote:border-l-2 [&_blockquote_p]:before:content-none [&_blockquote_p]:after:content-none",
        "prose-table:font-sans prose-table:text-small prose-img:rounded-panel prose-img:border prose-img:border-contour prose-hr:my-12",
        "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
