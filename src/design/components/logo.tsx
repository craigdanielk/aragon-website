import { cx } from "./cx";

export const SHIELD = "M2 2H30V18C30 27 23.5 32 16 35C8.5 32 2 27 2 18Z";
/** Four bars across nine equal stripes, each cut to the edge of the shield. */
export const BARS = "M5.11 2h3.11V30.63L5.11 27.48zM11.33 2h3.11V34.34L11.33 32.75zM17.56 2h3.11V32.75L17.56 34.34zM23.78 2h3.11V27.48L23.78 30.63z";

/**
 * The mark: a shield with four upright bars. The bars of Aragon have been on coats of arms
 * since the 12th century; ours are terminal green instead of red and gold.
 */
export function LogoMark({ className, mono }: { className?: string; mono?: boolean }) {
  return (
    <svg viewBox="0 0 32 37" className={cx("shrink-0", className)} aria-hidden="true">
      <path d={SHIELD} className={mono ? "fill-none stroke-current" : "fill-signal"} strokeWidth={mono ? 1.5 : undefined} />
      <path d={BARS} className={mono ? "fill-current" : "fill-on-signal"} />
    </svg>
  );
}

/** Mark and wordmark. The wordmark is live text, so it scales, translates and gets read out. */
export function Logo({ className, mono }: { className?: string; mono?: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5 text-fg", className)}>
      <LogoMark mono={mono} className="h-[1.6em] w-auto" />
      <span className="font-bold tracking-[0.02em] [font-stretch:112%]">ARAGON</span>
    </span>
  );
}
