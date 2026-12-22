import type { ToolId } from "./tools";

export type ProjectCollection = "clients" | "trend" | "products" | "systems";

/**
 * live     a public address that answered when it was last checked
 * private  in use, behind a sign-in, so there is nothing public to open
 * internal runs my own work and has no public address
 */
export type ProjectStatus = "live" | "private" | "internal";

export interface Shot {
  /** File name in public/work, without the width or extension. */
  file: string;
  shape: "tall" | "wide";
  alt: string;
  caption: string;
}

export interface Project {
  id: string;
  collection: ProjectCollection;
  name: string;
  /** What it is, in one line. */
  line: string;
  /** What was built. Plain and checkable, no invented figures. */
  built: string;
  role: string;
  year: string;
  tools: ToolId[];
  status: ProjectStatus;
  live?: { href: string; label: string };
  /** The first one is the picture on the card, always tall. */
  shots: Shot[];
}

/** When the live addresses were last opened and seen to work. */
export const CHECKED_ON = "2026-12-22";

const site = (id: string, name: string, more: [string, string] | []): Shot[] => [
  { file: `${id}-tall`, shape: "tall", alt: `The ${name} home page`, caption: "Home page" },
  ...more.map((caption, i): Shot => ({ file: `${id}-more${i + 1}`, shape: "wide", alt: `${name}: ${caption.toLowerCase()}`, caption })),
];
const plate = (file: string, alt: string): Shot[] => [{ file, shape: "tall", alt, caption: "A plate, not a screenshot. The real screens are private." }];

export const projects: Project[] = [
  {
    id: "xago", collection: "clients", name: "Xago", year: "2026", status: "live",
    line: "Cross-border money movement on stablecoins, settled on the XRP Ledger.",
    built: "I rebuilt the public platform from the ground up and ran the cutover to production. It is a multi-page Next.js site with motion-led storytelling and an agentic CMS, so the team edits pages without a developer.",
    role: "Design, build, cutover",
    tools: ["next", "react", "typescript", "tailwind", "gsap", "three", "supabase", "vercel", "xrp", "claude"],
    live: { href: "https://xago.io", label: "xago.io" },
    shots: site("xago", "Xago", ["The three steps to get started", "Who it is for, and how it is secured"]),
  },
  {
    id: "regenic", collection: "clients", name: "Regenic Lab", year: "2026", status: "live",
    line: "Doctor-led health care, delivered discreetly.",
    built: "The storefront and care flow for a doctor-prescribed health brand, with the payment architecture and courier integration behind it. It is a regulated product, so every step has to hold up.",
    role: "Developer and project manager",
    tools: ["lovable", "react", "vite", "typescript", "supabase", "claude"],
    live: { href: "https://regeniclab.co.za", label: "regeniclab.co.za" },
    shots: site("regenic", "Regenic Lab", ["How treatment works", "Starting an assessment"]),
  },
  {
    id: "primids", collection: "clients", name: "Primids", year: "2026", status: "live",
    line: "Hardware-backed protection for sensitive files.",
    built: "A marketing site for a custody product anchored by a physical key. The copy renders word for word from a signed content registry, gated by claim and word-budget checks, so what was approved is exactly what ships.",
    role: "Build, content system",
    tools: ["next", "react", "typescript", "tailwind", "supabase", "vercel"],
    live: { href: "https://primi-site.vercel.app", label: "primi-site.vercel.app" },
    shots: site("primids", "Primids", ["The principle behind the product", "How a request is authorised"]),
  },
  {
    id: "fireforge", collection: "clients", name: "Fireforge", year: "2026", status: "live",
    line: "Custom stainless braais, parrillas and fireplaces, made in South Africa.",
    built: "A dark, fire-lit catalogue site for a maker of built-to-order braais. Custom build enquiries and quote requests go straight to the workshop.",
    role: "Design and build",
    tools: ["next", "react", "typescript", "tailwind", "supabase", "vercel"],
    live: { href: "https://www.fireforgesa.co.za", label: "fireforgesa.co.za" },
    shots: site("fireforge", "Fireforge", ["The grill height control", "Accessories and custom builds"]),
  },
  {
    id: "champion-grip", collection: "clients", name: "Champion Grip", year: "2026", status: "live",
    line: "Lawn bowls grip spray and polish.",
    built: "A headless Shopify storefront: a Next.js front end on the Storefront API, with add to cart. I moved it from the old site through the Aurelix extract pipeline and ran a UI audit before launch.",
    role: "Migration, build, QA",
    tools: ["next", "react", "shopify", "gsap", "three", "playwright", "vercel"],
    live: { href: "https://championgrip.co.za", label: "championgrip.co.za" },
    shots: site("champion-grip", "Champion Grip", ["The pre-game ritual", "The product section"]),
  },
  {
    id: "thuris", collection: "clients", name: "Thuris", year: "2026", status: "live",
    line: "A botanical fragrance house and its founding collection.",
    built: "An editorial launch site for three rare botanical essences, with a pre-order flow for the first release.",
    role: "Design and build",
    tools: ["next", "react", "typescript", "tailwind", "gsap", "vercel"],
    live: { href: "https://thuris.store", label: "thuris.store" },
    shots: site("thuris", "Thuris", ["Three essences, one collection", "The bottle"]),
  },
  {
    id: "trend", collection: "trend", name: "Trend Digital", year: "2026", status: "live",
    line: "Regulated crypto-to-fiat infrastructure for global business payments.",
    built: "The public website and its scroll-film opening, where the brand mark assembles inside a glass globe as you scroll. It is the front door to the rest of the suite.",
    role: "Product, design, build",
    tools: ["next", "react", "typescript", "supabase", "vercel", "higgsfield", "claude"],
    live: { href: "https://www.trend.digital", label: "trend.digital" },
    shots: site("trend", "Trend Digital", ["Industries and coverage", "Questions and answers"]),
  },
  {
    id: "trend-crm", collection: "trend", name: "Trend CRM", year: "2026", status: "private",
    line: "The sales team's pipeline, built for how they actually sell.",
    built: "A custom CRM in place of an off-the-shelf one: a drag and drop pipeline, deals, contacts and tasks, saved views with shared and personal filters, colour-coded fields, and realtime updates across the team.",
    role: "Product and build",
    tools: ["next", "react", "typescript", "tailwind", "supabase", "vercel", "playwright"],
    shots: plate("plate-ledger", "An open ledger with ribbon markers on a table at night"),
  },
  {
    id: "signal-engine", collection: "trend", name: "Signal Engine", year: "2026", status: "private",
    line: "Outbound that runs on signals, not guesswork.",
    built: "It finds, enriches and scores prospects, then sends compiled playbook emails through warmed mailboxes, with no AI at send time. Replies flow back into the CRM, so every touch is on the record.",
    role: "Architect and operator",
    tools: ["python", "supabase", "postgres", "docker", "claude", "n8n"],
    shots: plate("plate-signal", "A brass signal lamp sending a beam across dark water"),
  },
  {
    id: "optaeo", collection: "products", name: "OptAEO", year: "2026", status: "live",
    line: "AI search readiness for any public website.",
    built: "It audits a site against 118 versioned rules across ten categories, writes a readiness report with evidence for every gap, compiles each fix into a safe draft pull request, then audits again.",
    role: "Product, design, build",
    tools: ["typescript", "node", "next", "react", "playwright", "supabase", "claude"],
    live: { href: "https://optaeo-zeta.vercel.app", label: "optaeo-zeta.vercel.app" },
    shots: site("optaeo", "OptAEO", ["What gets checked", "Who it is for"]),
  },
  {
    id: "aurelix-ci", collection: "products", name: "Aurelix Conversion Intelligence", year: "2026", status: "live",
    line: "A conversion review of any page, ending in a testable plan.",
    built: "Enter a page, a business model and a goal. It captures the page on desktop and mobile, runs fifteen scoped checks, says plainly which ones it could not measure, and hands back an action plan.",
    role: "Product and build",
    tools: ["next", "react", "typescript", "playwright", "claude", "vercel"],
    live: { href: "https://aurelix-conversion-intelligence.vercel.app", label: "aurelix-conversion-intelligence.vercel.app" },
    shots: site("aurelix-ci", "Aurelix Conversion Intelligence", ["The conversion lens", "From evidence to action"]),
  },
  {
    id: "aurelix-audit", collection: "products", name: "Aurelix UI/UX Audit", year: "2026", status: "live",
    line: "Find the friction. Make the next click easier.",
    built: "A machine-readable audit of a site's interface and experience across ten levels. It compares what it finds with a library of proven section patterns and turns the gaps into repair tasks.",
    role: "Architect and build",
    tools: ["python", "playwright", "next", "react", "supabase", "vercel"],
    live: { href: "https://aurelix-uiux-audit.vercel.app", label: "aurelix-uiux-audit.vercel.app" },
    shots: site("aurelix-audit", "Aurelix UI/UX Audit", ["Where it looks", "How a finding is shown"]),
  },
  {
    id: "reading-companion", collection: "products", name: "Jeralis", year: "2026", status: "live",
    line: "Read anything. Understand everything.",
    built: "A reading companion that keeps the meaning, tone and nuance of the original, explains the grammar and structure behind a passage, and shows what a flat translation would lose.",
    role: "Product and build",
    tools: ["next", "react", "typescript", "tailwind", "supabase", "claude"],
    live: { href: "https://ai-reading-companion-alpha.vercel.app", label: "ai-reading-companion-alpha.vercel.app" },
    shots: site("reading-companion", "Jeralis", []),
  },
  {
    id: "x402", collection: "products", name: "x402 Payment Guard", year: "2026", status: "internal",
    line: "Spending limits for autonomous agents, enforced at settlement.",
    built: "When an agent hits an HTTP 402 paywall, the guard checks the actual payment against caps, velocity, recipient and authority. It allows or denies it and writes an audit entry the agent cannot touch. Proven with real settlement.",
    role: "Design and build",
    tools: ["typescript", "node", "react", "vite", "postgres", "claude"],
    shots: plate("plate-telegraph", "A brass engine telegraph on a ship's bridge at night"),
  },
  {
    id: "north-star", collection: "systems", name: "North Star", year: "2026", status: "internal",
    line: "The fleet that plans, writes and executes the work.",
    built: "An agent operating system. Work is written as a brief with a contract for the end state, routed to executor lanes across several model providers, then verified against that contract before anything is called done.",
    role: "Architect and operator",
    tools: ["python", "supabase", "postgres", "docker", "github", "claude", "anthropic", "gemini", "cursor"],
    shots: plate("plate-chart", "A chart covered in branching pencil routes, lit by a lamp"),
  },
  {
    id: "sovereign-dashboard", collection: "systems", name: "Sovereign Dashboard", year: "2026", status: "private",
    line: "The operator's cockpit for the whole fleet.",
    built: "A review inbox where each finished brief arrives with its evidence scored. Promoting good work is one keystroke; rejecting bad work names the reason. Every verdict trains the next pre-check.",
    role: "Product and build",
    tools: ["next", "react", "typescript", "tailwind", "three", "supabase", "vercel"],
    shots: plate("plate-helm", "A helm station with glowing instruments at night"),
  },
  {
    id: "aurelix", collection: "systems", name: "Aurelix", year: "2026", status: "internal",
    line: "The engine that audits a site, then rebuilds it.",
    built: "A web-builder pipeline with a section and motion registry, an agentic CMS, and a studio board where live pages sit side by side for review and editing. Sites go in as a URL and come out rebuilt.",
    role: "Architect and build",
    tools: ["python", "node", "playwright", "next", "react", "shopify", "claude"],
    shots: plate("plate-blueprint", "A white-line blueprint of a hull on a drafting table"),
  },
  {
    id: "aragon", collection: "systems", name: "ARAGON", year: "2026", status: "live",
    line: "Living documentation of an AI agent system building itself.",
    built: "The system writes up its own deep dives, journey logs and debugging guides from real production work. A person reviews each one before it is published. You are standing in it.",
    role: "Architect and build",
    tools: ["next", "react", "typescript", "supabase", "python", "claude"],
    live: { href: "/blog", label: "Read what it publishes" },
    shots: [],
  },
  {
    id: "cinema", collection: "systems", name: "Scroll Cinema", year: "2026", status: "live",
    line: "Generated film, choreographed by the scrollbar.",
    built: "A pipeline that turns generated video into scroll-scrubbed scenes that land on an exact brand frame. Open the demo and scroll: the dive through the sails is its work.",
    role: "Pipeline and direction",
    tools: ["higgsfield", "next", "react", "typescript", "python", "claude"],
    live: { href: "https://oys-studio.vercel.app", label: "oys-studio.vercel.app" },
    shots: site("oys-studio", "Scroll Cinema", ["The scene after the dive", "A page further in"]),
  },
];

export const getProject = (id: string) => projects.find((p) => p.id === id);
export const statusLabel: Record<ProjectStatus, string> = { live: "Live", private: "Private", internal: "Internal" };
