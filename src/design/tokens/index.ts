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

/** Paper and ink share one warm hue, so every neutral belongs to the same sheet. */
const PAPER = 88;
/** Cinnabar, the red of a seal. */
const SEAL = 30;

export const color = {
  /** Surfaces, back to front. `canvas` is the paper, `raised` a whiter sheet laid on it. */
  sunken: { light: oklch(0.944, 0.011, PAPER), dark: oklch(0.152, 0.004, PAPER) },
  canvas: { light: oklch(0.973, 0.0075, PAPER), dark: oklch(0.182, 0.005, PAPER) },
  raised: { light: oklch(0.996, 0.002, PAPER), dark: oklch(0.216, 0.006, PAPER) },
  overlay: { light: oklch(0.996, 0.002, PAPER), dark: oklch(0.25, 0.007, PAPER) },

  /** Text tiers. Sumi ink: nearly black, never pure. */
  fg: { light: oklch(0.205, 0.006, PAPER), dark: oklch(0.945, 0.011, PAPER) },
  "fg-muted": { light: oklch(0.42, 0.009, PAPER), dark: oklch(0.775, 0.012, PAPER) },
  "fg-subtle": { light: oklch(0.505, 0.01, PAPER), dark: oklch(0.67, 0.012, PAPER) },

  /** Lines. `contour` is the keyline round a card, a print or a control; the rest divide what is inside one. */
  contour: { light: oklch(0.255, 0.007, PAPER), dark: oklch(0.6, 0.012, PAPER) },
  line: { light: oklch(0.888, 0.012, PAPER), dark: oklch(0.305, 0.008, PAPER) },
  "line-strong": { light: oklch(0.79, 0.014, PAPER), dark: oklch(0.42, 0.01, PAPER) },
  "line-control": { light: oklch(0.255, 0.007, PAPER), dark: oklch(0.6, 0.012, PAPER) },

  /** Ink does the work: links and the one main action. */
  accent: { light: oklch(0.205, 0.006, PAPER), dark: oklch(0.945, 0.011, PAPER) },
  "accent-fill": { light: oklch(0.205, 0.006, PAPER), dark: oklch(0.945, 0.011, PAPER) },
  "accent-fill-hover": { light: oklch(0.34, 0.009, PAPER), dark: oklch(0.86, 0.013, PAPER) },
  "on-accent": { light: oklch(0.985, 0.005, PAPER), dark: oklch(0.182, 0.005, PAPER) },
  "accent-soft": { light: oklch(0.928, 0.012, PAPER), dark: oklch(0.29, 0.008, PAPER) },

  /** The seal. The only colour, and rare: it marks something Craig has checked or signed. */
  seal: { light: oklch(0.53, 0.185, SEAL), dark: oklch(0.575, 0.185, SEAL) },
  "on-seal": { light: oklch(0.985, 0.005, PAPER), dark: oklch(0.99, 0.004, PAPER) },
  "seal-text": { light: oklch(0.5, 0.18, SEAL), dark: oklch(0.72, 0.15, SEAL) },

  /** Behind an open panel. */
  scrim: { light: "rgb(24 23 20 / 0.55)", dark: "rgb(0 0 0 / 0.7)" },

  /** Status, for the review desk. Healthy is plain text; these are for things that need attention. */
  success: { light: oklch(0.45, 0.085, 155), dark: oklch(0.8, 0.1, 155) },
  "success-soft": { light: oklch(0.935, 0.03, 150), dark: oklch(0.28, 0.035, 155) },
  warning: { light: oklch(0.475, 0.1, 70), dark: oklch(0.83, 0.12, 82) },
  "warning-soft": { light: oklch(0.94, 0.05, 85), dark: oklch(0.3, 0.045, 80) },
  danger: { light: oklch(0.47, 0.17, 25), dark: oklch(0.77, 0.13, 24) },
  "danger-soft": { light: oklch(0.935, 0.03, 30), dark: oklch(0.29, 0.06, 25) },
  "danger-fill": { light: oklch(0.47, 0.17, 25), dark: oklch(0.77, 0.13, 24) },
  "on-danger": { light: oklch(0.985, 0.005, PAPER), dark: oklch(0.182, 0.005, PAPER) },
  info: { light: oklch(0.45, 0.085, 250), dark: oklch(0.79, 0.085, 245) },
  "info-soft": { light: oklch(0.935, 0.02, 245), dark: oklch(0.285, 0.035, 250) },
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
  { fg: "on-accent", bg: "accent-fill-hover", min: 4.5, use: "Main button, hovered" },
  { fg: "on-seal", bg: "seal", min: 4.5, use: "Seal stamp" },
  { fg: "seal-text", bg: "canvas", min: 4.5, use: "Seal red as text" },
  { fg: "seal-text", bg: "raised", min: 4.5, use: "Seal red as text on a card" },
  { fg: "success", bg: "success-soft", min: 4.5, use: "Success badge" },
  { fg: "warning", bg: "warning-soft", min: 4.5, use: "Warning badge" },
  { fg: "danger", bg: "danger-soft", min: 4.5, use: "Error message" },
  { fg: "on-danger", bg: "danger-fill", min: 4.5, use: "Destructive button" },
  { fg: "info", bg: "info-soft", min: 4.5, use: "Info badge" },
  { fg: "contour", bg: "canvas", min: 3, use: "Keylines on paper" },
  { fg: "contour", bg: "raised", min: 3, use: "Keylines on a sheet" },
  { fg: "line-control", bg: "raised", min: 3, use: "Input borders" },
];

/* ---------- type ---------- */

/** Three voices: the site speaks in sans, people and agents in serif, machines in mono. */
export const font = {
  sans: { variable: "--font-geist-sans", fallback: "ui-sans-serif, system-ui, sans-serif", use: "Headings, interface, short copy" },
  serif: { variable: "--font-source-serif", fallback: "ui-serif, Georgia, serif", use: "Articles and anything an agent says" },
  mono: { variable: "--font-geist-mono", fallback: "ui-monospace, Menlo, monospace", use: "Code, dates, identifiers" },
} as const;

/** px size / unitless line height / tracking in em / weight */
export const type = {
  meta: { size: 12, line: 1.5, tracking: 0, weight: 400, use: "Dates, captions" },
  small: { size: 14, line: 1.5, tracking: -0.003, weight: 400, use: "Controls, card text" },
  body: { size: 16, line: 1.6, tracking: -0.006, weight: 400, use: "Default text" },
  lead: { size: 20, line: 1.5, tracking: -0.014, weight: 400, use: "Introductions, article text" },
  title: { size: 24, line: 1.25, tracking: -0.028, weight: 600, use: "Section titles" },
  heading: { size: 40, line: 1.08, tracking: -0.042, weight: 600, use: "Page headings" },
  display: { size: 72, line: 0.98, tracking: -0.055, weight: 600, use: "One per page, at most" },
} as const;

/* ---------- space, shape, depth, motion ---------- */

/** 4px base. Inside a group use 1 to 4; between groups 6 to 8; between sections 12 up. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 24: 96, 32: 128 } as const;

/** Paper is cut, not moulded: one small corner everywhere, and full circles for crests. */
export const radius = {
  control: { px: 4, use: "Buttons, inputs, badges" },
  panel: { px: 4, use: "Cards, prints, tables" },
  frame: { px: 6, use: "Dialogs" },
} as const;

/** Sheets lie flat until touched. A lifted sheet throws a soft, warm shadow. */
export const elevation = {
  raised: {
    light: "0 1px 0 rgb(32 29 22 / 0.04)",
    dark: "0 0 0 rgb(0 0 0 / 0)",
  },
  hover: {
    light: "0 1px 1px rgb(32 29 22 / 0.06), 0 14px 24px -14px rgb(32 29 22 / 0.38)",
    dark: "0 16px 28px -14px rgb(0 0 0 / 0.85)",
  },
  overlay: {
    light: "0 2px 4px rgb(32 29 22 / 0.06), 0 28px 56px -20px rgb(32 29 22 / 0.34)",
    dark: "0 28px 60px -18px rgb(0 0 0 / 0.9)",
  },
} satisfies Record<string, Themed>;

export const motion = {
  duration: {
    quick: { ms: 120, use: "Hover, press" },
    base: { ms: 200, use: "Menus, dialogs, toasts" },
    slow: { ms: 420, use: "A tile opening, a crest turning" },
  },
  easing: {
    out: { value: "cubic-bezier(0.2, 0.7, 0.2, 1)", use: "Things arriving" },
    in: { value: "cubic-bezier(0.5, 0, 0.9, 0.4)", use: "Things leaving" },
  },
} as const;

export const layout = {
  page: { px: 1360, use: "Page width" },
  text: { px: 680, use: "Longest comfortable line for articles" },
} as const;
