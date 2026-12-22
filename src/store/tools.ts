/**
 * The tools behind the work, with where each logo comes from.
 *   icon  an official mark from Simple Icons, packed into public/logos/tools.svg
 *   file  the vendor's own published file, used as it came
 *   none  no mark we may use, so the name is set as text
 * Run `npm run logos:build` after changing this list. Sources and terms: docs/LOGOS.md
 */
export type ToolGroup = "Build" | "Data and infrastructure" | "Platforms" | "AI" | "Craft";

export interface Tool {
  name: string;
  group: ToolGroup;
  icon?: string;
  file?: string;
}

export const TOOLS = {
  typescript: { name: "TypeScript", group: "Build", icon: "siTypescript" },
  react: { name: "React", group: "Build", icon: "siReact" },
  next: { name: "Next.js", group: "Build", icon: "siNextdotjs" },
  tailwind: { name: "Tailwind CSS", group: "Build", icon: "siTailwindcss" },
  vite: { name: "Vite", group: "Build", icon: "siVite" },
  three: { name: "Three.js", group: "Build", icon: "siThreedotjs" },
  gsap: { name: "GSAP", group: "Build", icon: "siGsap" },
  node: { name: "Node.js", group: "Build", icon: "siNodedotjs" },
  python: { name: "Python", group: "Build", icon: "siPython" },
  supabase: { name: "Supabase", group: "Data and infrastructure", icon: "siSupabase" },
  postgres: { name: "PostgreSQL", group: "Data and infrastructure", icon: "siPostgresql" },
  vercel: { name: "Vercel", group: "Data and infrastructure", icon: "siVercel" },
  cloudflare: { name: "Cloudflare", group: "Data and infrastructure", icon: "siCloudflare" },
  docker: { name: "Docker", group: "Data and infrastructure", icon: "siDocker" },
  fly: { name: "Fly.io", group: "Data and infrastructure", icon: "siFlydotio" },
  gcloud: { name: "Google Cloud", group: "Data and infrastructure", icon: "siGooglecloud" },
  github: { name: "GitHub", group: "Data and infrastructure", icon: "siGithub" },
  shopify: { name: "Shopify", group: "Platforms", icon: "siShopify" },
  wix: { name: "Wix", group: "Platforms", icon: "siWix" },
  lovable: { name: "Lovable", group: "Platforms" },
  xrp: { name: "XRP", group: "Platforms", icon: "siXrp" },
  claude: { name: "Claude", group: "AI", icon: "siClaude" },
  anthropic: { name: "Anthropic", group: "AI", icon: "siAnthropic" },
  chatgpt: { name: "ChatGPT", group: "AI" },
  gemini: { name: "Google Gemini", group: "AI", icon: "siGooglegemini" },
  cursor: { name: "Cursor", group: "AI", icon: "siCursor" },
  antigravity: { name: "Antigravity", group: "AI" },
  higgsfield: { name: "Higgsfield", group: "AI" },
  n8n: { name: "n8n", group: "AI", icon: "siN8n" },
  figma: { name: "Figma", group: "Craft", icon: "siFigma" },
  linear: { name: "Linear", group: "Craft", icon: "siLinear" },
  notion: { name: "Notion", group: "Craft", icon: "siNotion" },
  playwright: { name: "Playwright", group: "Craft", file: "/logos/playwright.svg" },
} satisfies Record<string, Tool>;

export type ToolId = keyof typeof TOOLS;

export const toolIds = Object.keys(TOOLS) as ToolId[];
export const toolGroups: ToolGroup[] = ["Build", "Data and infrastructure", "Platforms", "AI", "Craft"];
export const isTool = (id: string): id is ToolId => Object.hasOwn(TOOLS, id);
export const getTool = (id: ToolId): Tool => TOOLS[id];
