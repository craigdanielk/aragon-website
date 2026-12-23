import type { ReactNode } from "react";
import { cx } from "./cx";

/*
 * Crests. Each one is a circle and a few plain shapes repeated around it, the way family
 * crests are built, so it reads at 16px and at 400px. Drawn here in code on a 48 unit square
 * centred on 0,0. The `about` line says what the shape stands for and doubles as alt text.
 */

const n2 = (v: number) => Math.round(v * 100) / 100;

/** A shape repeated evenly around the centre. */
function Turn({ n, from = 0, children }: { n: number; from?: number; children: ReactNode }) {
  return Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`rotate(${n2(from + (360 / n) * i)})`}>
      {children}
    </g>
  ));
}

const dot = (r: number, y = 0) => <circle cy={y} r={r} />;
const ring = (r: number, w: number) => <circle r={r} fill="none" stroke="currentColor" strokeWidth={w} />;
const diamond = (y: number, w: number, h: number) => <path d={`M0 ${y - h}L${w} ${y}L0 ${y + h}L${-w} ${y}Z`} />;
const hex = (r: number) => {
  const p = Array.from({ length: 6 }, (_, i) => `${n2(r * Math.sin((i * Math.PI) / 3))} ${n2(-r * Math.cos((i * Math.PI) / 3))}`);
  return `M${p.join("L")}Z`;
};
/** The lens where two circles of the same size overlap. */
const petal = (y1: number, y2: number, bend: number) => `M0 ${y1}Q${bend} ${(y1 + y2) / 2} 0 ${y2}Q${-bend} ${(y1 + y2) / 2} 0 ${y1}Z`;

interface Crest {
  about: string;
  art: ReactNode;
}

const crests = {
  /* agents */
  sovereign: { about: "one large disc with eight around it", art: <>{dot(6)}<Turn n={8}>{dot(3.3, -13)}</Turn></> },
  forge: { about: "four diamonds joined into one", art: <Turn n={4}>{diamond(-8.1, 7.3, 7.3)}</Turn> },
  prism: { about: "three stacked triangles", art: <><path d="M0-15L7.6-2H-7.6Z" /><path d="M-8.4 0L-.8 13H-16Z" /><path d="M8.4 0L16 13H.8Z" /></> },
  scribe: { about: "three ruled lines", art: <><path d="M-12.6-10.2H12.6V-5H-12.6Z" /><path d="M-15.6-2.6H15.6V2.6H-15.6Z" /><path d="M-12.6 5H4V10.2H-12.6Z" /></> },
  compass: { about: "a four pointed star", art: <><path d="M0-17L4-4L17 0L4 4L0 17L-4 4L-17 0L-4-4Z" /><Turn n={4} from={45}>{dot(1.7, -10.5)}</Turn></> },
  aragon: { about: "four upright bars", art: <><path d="M-13.8-8.6H-9V8.6H-13.8Z" /><path d="M-6.2-14.6H-1.4V14.6H-6.2Z" /><path d="M1.4-14.6H6.2V14.6H1.4Z" /><path d="M9-8.6H13.8V8.6H9Z" /></> },
  deliver: { about: "three rising chevrons", art: <>{[-15, -5.5, 4].map((y) => <path key={y} d={`M0 ${y}L13 ${y + 8}V${y + 13}L0 ${y + 5}L-13 ${y + 13}V${y + 8}Z`} />)}</> },
  recon: { about: "a ring around a disc, like an eye", art: <>{ring(12.5, 5)}{dot(5)}</> },
  lore: { about: "one hexagon inside another", art: <><path d={hex(15.5)} fill="none" stroke="currentColor" strokeWidth="3.4" /><path d={hex(8.4)} /></> },
  sage: { about: "four petals made by overlapping circles", art: <Turn n={4} from={45}><path d={petal(-1.2, -17, 9.4)} /></Turn> },
  kira: { about: "four beams crossing like the frame of a well", art: <><path d="M-9.2-15.5H-4.4V15.5H-9.2Z" /><path d="M4.4-15.5H9.2V15.5H4.4Z" /><path d="M-15.5-9.2H15.5V-4.4H-15.5Z" /><path d="M-15.5 4.4H15.5V9.2H-15.5Z" /></> },
  executor: { about: "a wheel of four blades", art: <Turn n={4}><path d="M0-1V-16.5C8.6-16.5 11.6-9.4 8.6-1Z" /></Turn> },
  planner: { about: "three nested squares", art: <><path d="M-12.4-12.4H12.4V12.4H-12.4Z" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M-6.9-6.9H6.9V6.9H-6.9Z" fill="none" stroke="currentColor" strokeWidth="2.6" /><path d="M-2.4-2.4H2.4V2.4H-2.4Z" /></> },
  verify: { about: "two halves that match", art: <><path d="M-1.6-15.6V15.6A15.6 15.6 0 0 1-1.6-15.6Z" /><path d="M1.6-15.6V15.6A15.6 15.6 0 0 0 1.6-15.6Z" /></> },
  heartbeat: { about: "waves spreading from one point", art: <g transform="translate(0 9)">{[17, 11, 5].map((r, i) => <path key={r} d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0`} fill={i === 2 ? "currentColor" : "none"} stroke="currentColor" strokeWidth={i === 2 ? 0 : 3.2} />)}</g> },
  atlas: { about: "a chequer of nine squares", art: <>{[-1, 0, 1].flatMap((r) => [-1, 0, 1].filter((c) => (r + c) % 2 === 0).map((c) => <path key={`${r}${c}`} d={`M${c * 8.2 - 4.1} ${r * 8.2 - 4.1}h8.2v8.2h-8.2Z`} />))}</> },
  "meta-sovereign": { about: "six discs in a ring around a small one", art: <>{dot(2.6)}<Turn n={6}>{dot(5, -11.2)}</Turn></> },
  pulse: { about: "twelve rays, long and short", art: <><Turn n={6}><path d="M-1.7-16.5H1.7V-6H-1.7Z" /></Turn><Turn n={6} from={30}><path d="M-1.5-12.5H1.5V-7H-1.5Z" /></Turn></> },

  /* collections */
  clients: { about: "three discs together", art: <Turn n={3}>{dot(7, -8.4)}</Turn> },
  trend: { about: "three linked rings", art: <Turn n={3}><circle cy={-6} r={8.6} fill="none" stroke="currentColor" strokeWidth="2.8" /></Turn> },
  products: { about: "a square set inside a square", art: <><path d="M0-17L17 0L0 17L-17 0Z" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" /><path d="M-6.2-6.2H6.2V6.2H-6.2Z" /></> },
  systems: { about: "six petals around a centre", art: <Turn n={6}><path d={petal(-1.4, -17, 7.4)} /></Turn> },
  writing: { about: "a folded sheet with two lines", art: <><path d="M-10.5-15H4.5L10.5-9V15H-10.5Z" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" /><path d="M-5.6-3.2H5.6V0H-5.6Z" /><path d="M-5.6 4.4H5.6V7.6H-5.6Z" /></> },
  agents: { about: "eight discs in a ring", art: <><Turn n={8}>{dot(3.4, -12.6)}</Turn>{ring(5, 2.8)}</> },
  tools: { about: "a wheel of eight blades", art: <Turn n={8}><path d="M0-4.5L5.8-15.6A16.6 16.6 0 0 0 0-16.6Z" /></Turn> },
  all: { about: "nine squares", art: <>{[-1, 0, 1].flatMap((r) => [-1, 0, 1].map((c) => <path key={`${r}${c}`} d={`M${c * 9 - 3.5} ${r * 9 - 3.5}h7v7h-7Z`} />))}</> },
} satisfies Record<string, Crest>;

export type CrestId = keyof typeof crests;

export const isCrest = (id: string): id is CrestId => Object.hasOwn(crests, id);
export const crestAbout = (id: string) => (isCrest(id) ? crests[id].about : undefined);

export interface MonProps {
  id: string;
  /** `line` is ink on paper; `solid` is the same crest cut out of an ink disc. */
  tone?: "line" | "solid";
  /** Read out by screen readers. Leave empty where the name is already written beside it. */
  label?: string;
  className?: string;
}

export function Mon({ id, tone = "line", label, className }: MonProps) {
  const crest = isCrest(id) ? crests[id] : crests.all;
  return (
    <svg
      viewBox="-24 -24 48 48"
      className={cx("shrink-0", className)}
      fill="currentColor"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {tone === "solid" ? (
        <>
          <circle r="23" />
          <g className="fill-canvas text-canvas">{crest.art}</g>
        </>
      ) : (
        <>
          <circle r="22.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
          {crest.art}
        </>
      )}
    </svg>
  );
}
