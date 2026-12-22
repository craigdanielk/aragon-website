import type { ReactNode } from "react";
import { Logo } from "./logo";
import { TextLink } from "./link";
import { studioSection } from "@/lib/aurelix/section";

export interface FooterProps {
  groups: { title: string; links: { href: string; label: string }[] }[];
  children?: ReactNode;
}

export function Footer({ groups, children }: FooterProps) {
  return (
    <footer {...studioSection("site-footer")} className="mt-auto border-t border-contour bg-canvas">
      <div className="mx-auto grid max-w-page grid-cols-2 gap-x-6 gap-y-10 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[1.8fr_repeat(3,1fr)]">
        <div className="col-span-2 grid content-start gap-3 md:col-span-1">
          <Logo />
          <div className="max-w-[36ch] text-small text-fg-muted">{children}</div>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="text-small font-semibold text-fg">{g.title}</h2>
            <ul className="mt-2">
              {g.links.map((l) => (
                <li key={l.href}>
                  <TextLink href={l.href} variant="quiet" className="inline-block py-1.5 text-small">
                    {l.label}
                  </TextLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
