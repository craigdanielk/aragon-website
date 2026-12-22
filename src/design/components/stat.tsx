import type { ReactNode } from "react";

/** A number worth leading with. `source` says where it came from; if you cannot fill it in, do not show the number. */
export function Stat({ value, label, source }: { value: ReactNode; label: string; source: string }) {
  return (
    <div className="grid gap-1">
      <p className="text-heading tabular-nums">{value}</p>
      <p className="text-body text-fg">{label}</p>
      <p className="text-small text-fg-subtle">{source}</p>
    </div>
  );
}
