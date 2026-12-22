import { cx } from "./cx";
import { Mon } from "./mon";

/** The mark: four upright bars, as on the old arms of Aragon, cut out of an ink disc. */
export function LogoMark({ className, mono }: { className?: string; mono?: boolean }) {
  return <Mon id="aragon" tone={mono ? "line" : "solid"} className={className} />;
}

/** Mark and wordmark. The wordmark is live text, so it scales, translates and gets read out. */
export function Logo({ className, mono }: { className?: string; mono?: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5 text-fg", className)}>
      <LogoMark mono={mono} className="size-[1.75em]" />
      <span className="text-[1.0625em] font-semibold tracking-[-0.03em]">Aragon</span>
    </span>
  );
}
