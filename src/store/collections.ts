import type { CrestId } from "@/design/components/mon";
import type { ProjectCollection } from "./projects";

export type CollectionId = ProjectCollection | "writing" | "agents" | "tools";

export interface Collection {
  id: CollectionId;
  name: string;
  /** Shorter name for the header. */
  short: string;
  line: string;
  href: string;
  crest: CrestId;
}

export const collections: Collection[] = [
  { id: "clients", name: "Client builds", short: "Client builds", href: "/collections/clients", crest: "clients", line: "Sites and stores I shipped for the people who hired me." },
  { id: "trend", name: "Trend Digital suite", short: "Trend suite", href: "/collections/trend", crest: "trend", line: "One payments company's growth stack, from first touch to closed deal." },
  { id: "products", name: "Products", short: "Products", href: "/collections/products", crest: "products", line: "Things I built to sell, audit and read the web." },
  { id: "systems", name: "Agent systems", short: "Agent systems", href: "/collections/systems", crest: "systems", line: "The machines that build the rest." },
  { id: "writing", name: "Writing", short: "Writing", href: "/blog", crest: "writing", line: "What got built, what it cost, and what broke." },
  { id: "agents", name: "Agents", short: "Agents", href: "/agents", crest: "agents", line: "One job each, and a crest to tell them apart." },
  { id: "tools", name: "Tools", short: "Tools", href: "/tools", crest: "tools", line: "What the work is made with, and which pieces use what." },
];

export const getCollection = (id: string) => collections.find((c) => c.id === id);
