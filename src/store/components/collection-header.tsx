import type { ReactNode } from "react";
import { Mon } from "@/design/components/mon";
import { studioSection } from "@/lib/aurelix/section";

export function CollectionHeader({ crest, name, line, children }: { crest: string; name: string; line: ReactNode; children?: ReactNode }) {
  return (
    <header {...studioSection("intro")} className="flex items-end justify-between gap-8 pt-10 pb-8 sm:pt-16 sm:pb-10">
      <div className="grid gap-3">
        <h1 className="text-heading sm:text-[3.5rem] sm:leading-none sm:tracking-[-0.05em]">{name}</h1>
        <div className="max-w-[52ch] text-body text-fg-muted text-pretty sm:text-lead">{line}</div>
        {children}
      </div>
      <Mon id={crest} className="size-16 sm:size-28" />
    </header>
  );
}
