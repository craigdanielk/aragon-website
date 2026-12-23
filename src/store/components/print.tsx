import { cx } from "@/design/components/cx";
import type { Shot } from "../projects";

const widths = { tall: [400, 720, 1200], wide: [720, 1440] } as const;
const size = { tall: [1200, 1500], wide: [1440, 900] } as const;

/** A picture from public/work at the size the screen needs. `sizes` says how wide it is drawn. */
export function Print({ shot, sizes, priority, className }: { shot: Shot; sizes: string; priority?: boolean; className?: string }) {
  const w = widths[shot.shape];
  const [width, height] = size[shot.shape];
  return (
    // The files are cut to these widths ahead of time, so they need no image server.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/work/${shot.file}-${w[1]}.webp`}
      srcSet={w.map((n) => `/work/${shot.file}-${n}.webp ${n}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      alt={shot.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cx("block h-auto w-full", className)}
    />
  );
}
