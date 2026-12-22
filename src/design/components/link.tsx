import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "./cx";

export interface TextLinkProps {
  href: string;
  children: ReactNode;
  /** `inline` is underlined and sits in a sentence; `standalone` is a line of its own. */
  variant?: "inline" | "standalone" | "quiet";
  className?: string;
  onClick?: () => void;
}

const variants = {
  inline: "text-accent underline decoration-1 underline-offset-[0.2em] decoration-accent/40 hover:decoration-accent",
  standalone: "font-medium text-accent hover:underline underline-offset-[0.25em]",
  quiet: "text-fg-muted hover:text-fg hover:underline underline-offset-[0.25em]",
};

/** Internal links route on the client; external ones open in place and say so to screen readers. */
export function TextLink({ href, children, variant = "inline", className, onClick }: TextLinkProps) {
  const cls = cx("transition-colors duration-quick", variants[variant], className);
  if (/^(https?:|mailto:)/.test(href)) {
    return (
      <a href={href} className={cls} onClick={onClick} rel="noopener noreferrer">
        {children}
        {href.startsWith("http") && <span className="sr-only"> (external site)</span>}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} onClick={onClick}>
      {children}
    </Link>
  );
}
