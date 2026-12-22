import Link from "next/link";
import type { ReactNode } from "react";
import { formToken, type Admin } from "@/lib/aragon/session";
import { signOut } from "../actions";
import { Button } from "./ui";

const LINKS = [
  ["/admin", "Posts"],
  ["/admin/agents", "Agents"],
  ["/admin/media", "Images"],
  ["/admin/activity", "Activity"],
];

export function Desk({ admin, title, aside, children }: { admin: Admin; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-[var(--border)] pb-4 text-sm">
        <nav aria-label="Review desk" className="flex flex-wrap gap-5">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="py-2 font-medium underline-offset-4 hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <form action={signOut} className="ml-auto flex items-center gap-4">
          <input type="hidden" name="form_token" value={formToken(admin.token)} />
          <span className="opacity-70">
            {admin.name}, {admin.role}
          </span>
          <Button>Sign out</Button>
        </form>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {aside}
      </div>
      <div className="space-y-6">{children}</div>
    </div>
  );
}
