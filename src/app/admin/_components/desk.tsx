import type { ReactNode } from "react";
import { Button, Container, TextLink } from "@/design/components";
import { formToken, type Admin } from "@/lib/aragon/session";
import { signOut } from "../actions";

const LINKS = [
  ["/admin", "Posts"],
  ["/admin/agents", "Agents"],
  ["/admin/media", "Images"],
  ["/admin/activity", "Activity"],
];

export function Desk({ admin, title, aside, children }: { admin: Admin; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <Container className="pt-6 pb-24">
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line pb-4 text-small">
        <nav aria-label="Review desk" className="flex flex-wrap gap-5">
          {LINKS.map(([href, label]) => (
            <TextLink key={href} href={href} variant="quiet" className="py-2 font-medium">
              {label}
            </TextLink>
          ))}
        </nav>
        <form action={signOut} className="ml-auto flex items-center gap-4">
          <input type="hidden" name="form_token" value={formToken(admin.token)} />
          <span className="text-fg-subtle">
            {admin.name}, {admin.role}
          </span>
          <Button type="submit" size="sm" variant="secondary">Sign out</Button>
        </form>
      </div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 max-w-[32ch] text-[1.75rem] leading-tight font-semibold tracking-[-0.022em] break-words sm:text-heading">{title}</h1>
        {aside}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">{children}</div>
    </Container>
  );
}
