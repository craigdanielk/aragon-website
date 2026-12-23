import { cx } from "@/design/components/cx";

/**
 * The seal: Craig's four bars cut out of a red square, the way a print is signed.
 * It means one thing, that a person has checked this. Never use it as decoration.
 */
export function Seal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("shrink-0", className)} aria-hidden="true">
      <path className="fill-seal" d="M2.2 1.1 21.6.8q1.6 0 1.7 1.5l-.2 19.4q-.1 1.5-1.6 1.5l-19.2.1Q.8 23.3.8 21.8L.7 2.7Q.7 1.2 2.2 1.1Z" />
      <path className="fill-on-seal" d="M4.9 8.3h2.3v7.4h-2.3zM8.8 5h2.3v14h-2.3zM12.9 5h2.3v14h-2.3zM16.8 8.3h2.3v7.4h-2.3z" />
    </svg>
  );
}
