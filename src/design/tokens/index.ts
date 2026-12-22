/**
 * ARAGON design tokens: the single source of truth.
 *
 * Edit values here, then run `npm run design:build`. That regenerates:
 *   src/design/tokens/tokens.css      CSS variables + Tailwind theme (this site)
 *   public/brand/aragon-tokens.json   plain JSON (admin, other products)
 *
 * This file has no imports on purpose: Node can run it directly when generating.
 */

export type ThemeName = "light" | "dark";
export type Themed = Record<ThemeName, string>;

/* ---------- colour maths ---------- */

type Rgb = [number, number, number];

function oklchToLinear(l: number, c: number, h: number): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

/** OKLCH to hex. Chroma is reduced until the colour fits in sRGB, so hue and lightness hold. */
export function oklch(l: number, c: number, h: number): string {
  let chroma = c;
  let rgb = oklchToLinear(l, chroma, h);
  while (chroma > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) {
    chroma -= 0.002;
    rgb = oklchToLinear(l, Math.max(chroma, 0), h);
  }
  return (
    "#" +
    rgb
      .map((v) => {
        const x = Math.min(1, Math.max(0, v));
        const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
        return Math.round(s * 255).toString(16).padStart(2, "0");
      })
      .join("")
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio between two hex colours. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* ---------- colour roles ---------- */

/** Every neutral leans slightly towards the brand green, so nothing is plain grey. */
const INK = 155;

export const color = {
  /** Surfaces, back to front. Depth comes from these steps, not from borders. */
  sunken: { light: oklch(0.942, 0.009, INK), dark: oklch(0.142, 0.012, INK) },
  canvas: { light: oklch(0.978, 0.005, INK), dark: oklch(0.178, 0.014, INK) },
  raised: { light: "#ffffff", dark: oklch(0.222, 0.016, INK) },
  overlay: { light: "#ffffff", dark: oklch(0.262, 0.018, INK) },

  /** Text tiers. */
  fg: { light: oklch(0.205, 0.022, INK), dark: oklch(0.952, 0.008, INK) },
  "fg-muted": { light: oklch(0.405, 0.022, INK), dark: oklch(0.79, 0.014, INK) },
  "fg-subtle": { light: oklch(0.49, 0.02, INK), dark: oklch(0.685, 0.016, INK) },

  /** Lines. `line-control` is the only one that has to be seen to use the UI (3:1). */
  line: { light: oklch(0.895, 0.011, INK), dark: oklch(0.302, 0.018, INK) },
  "line-strong": { light: oklch(0.81, 0.015, INK), dark: oklch(0.41, 0.02, INK) },
  "line-control": { light: oklch(0.6, 0.02, INK), dark: oklch(0.56, 0.02, INK) },

  /** The brand green. `accent` is for text and icons, `accent-fill` for the one main action. */
  accent: { light: oklch(0.46, 0.14, 149), dark: oklch(0.86, 0.235, 146) },
  "accent-fill": { light: oklch(0.415, 0.125, 150), dark: "#00ff41" },
  "accent-fill-hover": { light: oklch(0.345, 0.105, 151), dark: oklch(0.93, 0.18, 147) },
  "on-accent": { light: "#ffffff", dark: oklch(0.178, 0.014, INK) },
  "accent-soft": { light: oklch(0.935, 0.055, 150), dark: oklch(0.29, 0.06, 151) },

  /** Signal: the original terminal green, the same in both themes. For slabs and the mark. */
  signal: { light: "#00ff41", dark: "#00ff41" },
  "on-signal": { light: oklch(0.178, 0.014, INK), dark: oklch(0.178, 0.014, INK) },
  "on-signal-muted": { light: oklch(0.3, 0.05, INK), dark: oklch(0.3, 0.05, INK) },

  /** Status. Healthy is plain text; these are for things that need attention. */
  success: { light: oklch(0.46, 0.13, 155), dark: oklch(0.82, 0.17, 155) },
  "success-soft": { light: oklch(0.94, 0.045, 155), dark: oklch(0.29, 0.05, 155) },
  warning: { light: oklch(0.48, 0.11, 70), dark: oklch(0.84, 0.15, 82) },
  "warning-soft": { light: oklch(0.95, 0.055, 85), dark: oklch(0.3, 0.05, 80) },
  danger: { light: oklch(0.49, 0.18, 27), dark: oklch(0.77, 0.14, 24) },
  "danger-soft": { light: oklch(0.945, 0.03, 25), dark: oklch(0.29, 0.065, 25) },
  "danger-fill": { light: oklch(0.49, 0.18, 27), dark: oklch(0.77, 0.14, 24) },
  "on-danger": { light: "#ffffff", dark: oklch(0.178, 0.014, INK) },
  info: { light: oklch(0.47, 0.14, 255), dark: oklch(0.79, 0.11, 245) },
  "info-soft": { light: oklch(0.945, 0.03, 250), dark: oklch(0.29, 0.05, 250) },

  /** Illustration only: armour, cloth and shadow in the agent portraits. */
  "arms-ink": { light: oklch(0.21, 0.022, INK), dark: oklch(0.15, 0.014, INK) },
  "arms-paper": { light: oklch(0.985, 0.006, INK), dark: oklch(0.955, 0.01, INK) },
  "arms-steel": { light: oklch(0.72, 0.018, INK), dark: oklch(0.7, 0.02, INK) },
  "arms-steel-dark": { light: oklch(0.56, 0.02, INK), dark: oklch(0.52, 0.02, INK) },
} satisfies Record<string, Themed>;

export type ColorRole = keyof typeof color;

/** Text/background pairs the site relies on, with the WCAG ratio each must reach. */
export const contrastPairs: { fg: ColorRole; bg: ColorRole; min: number; use: string }[] = [
  { fg: "fg", bg: "canvas", min: 7, use: "Headings and body text" },
  { fg: "fg", bg: "overlay", min: 7, use: "Menus and dialogs" },
  { fg: "fg-muted", bg: "canvas", min: 4.5, use: "Supporting text" },
  { fg: "fg-muted", bg: "overlay", min: 4.5, use: "Supporting text in menus" },
  { fg: "fg-subtle", bg: "sunken", min: 4.5, use: "Dates and captions" },
  { fg: "fg-subtle", bg: "raised", min: 4.5, use: "Captions on cards" },
  { fg: "accent", bg: "canvas", min: 4.5, use: "Links" },
  { fg: "accent", bg: "accent-soft", min: 4.5, use: "Selected tabs" },
  { fg: "on-accent", bg: "accent-fill", min: 4.5, use: "Main button" },
  { fg: "on-signal", bg: "signal", min: 7, use: "Signal slab" },
  { fg: "on-signal-muted", bg: "signal", min: 4.5, use: "Small text on the signal slab" },
  { fg: "success", bg: "success-soft", min: 4.5, use: "Success badge" },
  { fg: "warning", bg: "warning-soft", min: 4.5, use: "Warning badge" },
  { fg: "danger", bg: "danger-soft", min: 4.5, use: "Error message" },
  { fg: "on-danger", bg: "danger-fill", min: 4.5, use: "Destructive button" },
  { fg: "info", bg: "info-soft", min: 4.5, use: "Info badge" },
  { fg: "line-control", bg: "raised", min: 3, use: "Input borders" },
];

/* ---------- agent colours ---------- */

/** Hue and chroma per agent. Lightness is solved per theme, so the text always passes AA. */
export const agentHue: Record<string, { h: number; c: number }> = {
  sovereign: { h: 72, c: 0.16 },
  forge: { h: 27, c: 0.2 },
  prism: { h: 306, c: 0.2 },
  scribe: { h: 277, c: 0.17 },
  compass: { h: 183, c: 0.12 },
  aragon: { h: 146, c: 0.2 },
  deliver: { h: 128, c: 0.17 },
  recon: { h: 46, c: 0.18 },
  lore: { h: 292, c: 0.16 },
  sage: { h: 236, c: 0.14 },
  kira: { h: 355, c: 0.19 },
  executor: { h: 163, c: 0.14 },
  planner: { h: 97, c: 0.15 },
  verify: { h: 214, c: 0.12 },
  heartbeat: { h: 14, c: 0.19 },
  atlas: { h: 262, c: 0.17 },
  "meta-sovereign": { h: 58, c: 0.15 },
  "sovereign-r17": { h: 40, c: 0.12 },
  pulse: { h: 335, c: 0.17 },
};

const AGENT_MIN_CONTRAST = 5;

function solveLightness(h: number, c: number, surfaces: string[], from: number, step: number): string {
  for (let l = from; l > 0.2 && l < 0.98; l += step) {
    const hex = oklch(l, c, h);
    if (surfaces.every((s) => contrast(hex, s) >= AGENT_MIN_CONTRAST)) return hex;
  }
  throw new Error(`No readable lightness for hue ${h}`);
}

export interface AgentColor {
  /** Readable as text on every surface and on `soft`. */
  text: Themed;
  /** Quiet tint for panels behind the agent. */
  soft: Themed;
  /** Full-strength cloth colour, same in both themes. Illustration only. */
  solid: Themed;
}

export function agentColor(slug: string): AgentColor {
  const { h, c } = agentHue[slug];
  const soft = { light: oklch(0.93, c * 0.22, h), dark: oklch(0.275, c * 0.3, h) };
  const neutral = (t: ThemeName) => [color.sunken[t], color.canvas[t], color.raised[t], color.overlay[t]];
  const solid = oklch(0.66, c, h);
  return {
    soft,
    text: {
      light: solveLightness(h, c, [...neutral("light"), soft.light], 0.6, -0.005),
      dark: solveLightness(h, c, [...neutral("dark"), soft.dark], 0.68, 0.005),
    },
    solid: { light: solid, dark: solid },
  };
}

/* ---------- type ---------- */

/** Three voices: the site speaks in sans, people and agents in serif, machines in mono. */
export const font = {
  sans: { variable: "--font-archivo", fallback: "ui-sans-serif, system-ui, sans-serif", use: "Headings, interface, short copy" },
  serif: { variable: "--font-source-serif", fallback: "ui-serif, Georgia, serif", use: "Articles and anything an agent says" },
  mono: { variable: "--font-geist-mono", fallback: "ui-monospace, Menlo, monospace", use: "Code, dates, identifiers" },
} as const;

/** px size / unitless line height / tracking in em / weight */
export const type = {
  meta: { size: 12, line: 1.5, tracking: 0, weight: 400, use: "Dates, captions" },
  small: { size: 14, line: 1.5, tracking: 0, weight: 400, use: "Controls, table rows" },
  body: { size: 16, line: 1.6, tracking: 0, weight: 400, use: "Default text" },
  lead: { size: 20, line: 1.55, tracking: -0.003, weight: 400, use: "Introductions, article text" },
  title: { size: 24, line: 1.25, tracking: -0.012, weight: 640, use: "Card and section titles" },
  heading: { size: 36, line: 1.12, tracking: -0.022, weight: 660, use: "Page and section headings" },
  display: { size: 64, line: 1.0, tracking: -0.034, weight: 680, use: "One per page, at most" },
} as const;

/* ---------- space, shape, depth, motion ---------- */

/** 4px base. Inside a group use 1 to 4; between groups 6 to 8; between sections 12 up. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 24: 96, 32: 128 } as const;

export const radius = {
  control: { px: 4, use: "Buttons, inputs, badges" },
  panel: { px: 8, use: "Cards, tables, code" },
  frame: { px: 12, use: "Dialogs, portraits" },
} as const;

/** Light comes from above. Dark mode adds a top edge, because shadows barely show there. */
export const elevation = {
  raised: {
    light: "0 1px 2px rgb(10 30 18 / 0.06), 0 1px 3px rgb(10 30 18 / 0.10)",
    dark: "inset 0 1px 0 rgb(255 255 255 / 0.05), 0 1px 3px rgb(0 0 0 / 0.40)",
  },
  hover: {
    light: "0 2px 4px -1px rgb(10 30 18 / 0.08), 0 8px 16px -4px rgb(10 30 18 / 0.14)",
    dark: "inset 0 1px 0 rgb(255 255 255 / 0.08), 0 8px 18px -4px rgb(0 0 0 / 0.55)",
  },
  overlay: {
    light: "0 4px 6px -2px rgb(10 30 18 / 0.06), 0 16px 32px -6px rgb(10 30 18 / 0.20)",
    dark: "inset 0 1px 0 rgb(255 255 255 / 0.08), 0 16px 36px -6px rgb(0 0 0 / 0.70)",
  },
} satisfies Record<string, Themed>;

export const motion = {
  duration: {
    quick: { ms: 120, use: "Hover, press" },
    base: { ms: 200, use: "Menus, dialogs, toasts" },
    slow: { ms: 480, use: "The one entrance on a page" },
  },
  easing: {
    out: { value: "cubic-bezier(0.2, 0.7, 0.2, 1)", use: "Things arriving" },
    in: { value: "cubic-bezier(0.5, 0, 0.9, 0.4)", use: "Things leaving" },
  },
} as const;

export const layout = {
  page: { px: 1200, use: "Page width" },
  text: { px: 680, use: "Longest comfortable line for articles" },
} as const;
