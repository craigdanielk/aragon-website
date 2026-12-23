import type { ReactNode } from "react";
import { cx } from "@/design/components/cx";

/*
 * Each post gets its own ink drawing, made from the post itself: its address picks the scene and
 * places everything in it, and its number of sections sets how many stones, ridges or waves there are.
 * The same post always gets the same drawing.
 */
export interface CoverFacts {
  slug: string;
  sections: number;
}

/** Repeatable numbers from 0 to 1, started from the post's address. */
function dice(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Roll = (min: number, max: number) => number;
const steps = (from: number, to: number, by: number) => Array.from({ length: Math.ceil((to - from) / by) }, (_, i) => from + i * by);

/** A raked garden: one stone for each section, with the sand combed around it. */
function Garden({ n, roll }: { n: number; roll: Roll }) {
  const stones: { x: number; y: number; r: number }[] = [];
  for (let tries = 0; stones.length < n && tries < 400; tries++) {
    const s = { x: roll(10, 190), y: roll(20, 230), r: roll(5, stones.length ? 13 : 24) };
    if (stones.every((o) => Math.hypot(o.x - s.x, o.y - s.y) > o.r + s.r + 26)) stones.push(s);
  }
  return (
    <>
      <path d={steps(5, 250, 7).map((y) => `M0 ${y}H200`).join("")} />
      {stones.map(({ x, y, r }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          {[21, 14, 7].map((gap) => <circle key={gap} r={r + gap} className="fill-canvas" />)}
          <ellipse rx={r} ry={Math.round(r * 0.86)} fill="currentColor" />
        </g>
      ))}
    </>
  );
}

/** Ridges fading back to a sun: one ridge for each section. */
function Ridges({ n, roll }: { n: number; roll: Roll }) {
  const top = roll(90, 120);
  return (
    <>
      <circle cx={roll(45, 155)} cy={top - roll(20, 45)} r={roll(16, 30)} fill="currentColor" />
      {steps(0, n, 1).map((i) => {
        const base = top + (i * (235 - top)) / n;
        const points = steps(0, 5, 1).map(() => Math.round(base + roll(-24, 14)));
        const line = `M-10 ${points[0]}Q15 ${points[1]} 45 ${points[2]}T105 ${points[3]}T165 ${points[4]}T215 ${points[0]}`;
        return (
          <g key={i}>
            <path d={`${line}V260H-10Z`} className="fill-canvas" />
            {[5, 10].map((y) => <path key={y} d={line} transform={`translate(0 ${y})`} opacity={0.5} />)}
          </g>
        );
      })}
    </>
  );
}

/** Rows of round waves under a moon: the more sections, the higher the sea. */
function Sea({ n, roll, id }: { n: number; roll: Roll; id: string }) {
  const r = [20, 25, 33.4][roll(0, 2)];
  const wave = (x: number, y: number) => (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
      {[1, 0.74, 0.48, 0.22].map((k) => <circle key={k} r={r * k} className="fill-canvas" />)}
    </g>
  );
  const sea = Math.round(190 - n * 11);
  return (
    <>
      <circle cx={roll(45, 155)} cy={sea - roll(18, 34)} r={roll(20, 34)} fill="currentColor" />
      <pattern id={id} y={sea} width={r * 2} height={r} patternUnits="userSpaceOnUse">
        {[0, 1, 2, 3, 4].flatMap((row) => (row % 2 ? [r] : [0, r * 2]).map((x) => wave(x, (row * r) / 2)))}
      </pattern>
      <rect y={sea} width="200" height={250 - sea} fill={`url(#${id})`} stroke="none" />
      <path d={`M0 ${sea}H200`} />
    </>
  );
}

/** Something taken apart: one ring for each section, each turned a little from the last. */
function Section({ n, roll }: { n: number; roll: Roll }) {
  return (
    <g transform="translate(100 125)">
      {steps(0, n, 1).map((i) => {
        const r = 20 + (i * 70) / n;
        return (
          <g key={i} transform={`rotate(${roll(0, 359)})`}>
            {[0, 3.5].map((d) => <circle key={d} r={r + d} pathLength={100} strokeDasharray={`${roll(58, 88)} 100`} />)}
          </g>
        );
      })}
      <circle r="10" fill="currentColor" />
    </g>
  );
}

/** Uprights like a stand of bamboo: one for each section. */
function Grove({ n, roll }: { n: number; roll: Roll }) {
  return (
    <>
      <circle cx={roll(50, 150)} cy={roll(60, 100)} r={roll(20, 32)} fill="currentColor" />
      {steps(0, n, 1).map((i) => {
        const x = Math.round(14 + (i * 172) / n + roll(0, 8));
        const [w, top] = [roll(6, 12), roll(-10, 60)];
        return (
          <g key={i} className="fill-canvas">
            <rect x={x} y={top} width={w} height={270 - top} />
            <path d={steps(top + roll(24, 44), 250, 44).map((y) => `M${x} ${y}h${w}m0 3h${-w}`).join("")} />
          </g>
        );
      })}
    </>
  );
}

const scenes = [Garden, Ridges, Sea, Section, Grove];

export function PostCover({ cover: { slug, sections }, className }: { cover: CoverFacts; className?: string }) {
  const next = dice(slug);
  const roll: Roll = (min, max) => Math.round(min + next() * (max - min));
  const Scene = scenes[Math.floor(dice(`scene ${slug}`)() * scenes.length)];
  return (
    <svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="0.9" className={cx("block size-full bg-canvas", className)} aria-hidden="true">
      <Scene n={Math.min(9, Math.max(3, sections))} roll={roll} id={`sea-${slug}`} />
    </svg>
  );
}
