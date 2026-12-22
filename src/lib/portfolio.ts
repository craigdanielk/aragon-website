export interface PortfolioRepo {
  name: string;
  description: string;
  category: 'ai-infrastructure' | 'automation' | 'web-platform' | 'tooling';
  techStack: string[];
  /** Only addresses that answer. Checked by hand, last on 2026-12-22. */
  url?: string;
  /** Only repositories a visitor can open. Private ones have no link. */
  github?: string;
}

export const portfolioRepos: PortfolioRepo[] = [
  {
    name: "Champion Grip",
    description:
      "E-commerce product site for lawn bowling grips, with a product catalogue and variant selection.",
    category: "web-platform",
    techStack: ["Next.js 16", "React 19", "Tailwind CSS", "Vercel"],
  },
  {
    name: "ARAGON Engine",
    description:
      "Content pipeline behind this blog. Harvests topics from development logs, drafts posts with context from the RAG system, and queues them for review.",
    category: "ai-infrastructure",
    techStack: ["Python", "Claude API", "Supabase", "RAG"],
  },
  {
    name: "A.R.A.G.O.N. Website",
    description:
      "The site you are reading: blog, workflows, the agent pages, a consultation chat, and the brand kit the rest of ARAGON is meant to use.",
    category: "web-platform",
    techStack: ["Next.js 16", "React 19", "Tailwind CSS 4", "Vercel"],
    url: "https://aragon-website-livid.vercel.app",
    github: "https://github.com/craigdanielk/aragon-website",
  },
  {
    name: "Sovereign Dashboard",
    description:
      "Master orchestrator dashboard for the agent army. Shows planned sprints and which agent has which piece of work.",
    category: "ai-infrastructure",
    techStack: ["Next.js", "TypeScript", "Supabase", "Vercel"],
  },
  {
    name: "RAG System",
    description:
      "Semantic search and knowledge retrieval for the agents. The part that lets them remember things.",
    category: "ai-infrastructure",
    techStack: ["Python", "Pinecone", "Claude API", "Supabase"],
  },
  {
    name: "Forge",
    description:
      "Project pipeline CLI that takes a brief through spec, architecture, tickets, agent assignment, and deployment. The build system behind the BRIEF protocol.",
    category: "automation",
    techStack: ["Python", "Claude API", "CLI"],
  },
  {
    name: "LORE",
    description:
      "Bulk document ingestion pipeline for RAG infrastructure. Indexes, retrieves, and composes knowledge for the agent ecosystem.",
    category: "ai-infrastructure",
    techStack: ["Python", "Pinecone", "Claude API"],
  },
  {
    name: "Web Builder",
    description:
      "Multi-pass website generation pipeline using decomposed design primitives. Section taxonomy, style schemas, industry presets, and orchestration scripts.",
    category: "automation",
    techStack: ["TypeScript", "Claude API", "Node.js"],
    github: "https://github.com/craigdanielk/web-builder",
  },
  {
    name: "Control Tower",
    description:
      "Central command and monitoring for the distributed agent system. Health checks, task routing, and somewhere to look when things go quiet.",
    category: "ai-infrastructure",
    techStack: ["TypeScript", "Supabase", "Node.js"],
  },
  {
    name: "LISA",
    description:
      "Language Intent to Software Architecture. Conversational specification builder that transforms natural language intent into validated system architectures.",
    category: "ai-infrastructure",
    techStack: ["Python", "Claude API", "TypeScript"],
  },
  {
    name: "Phase0 Expert",
    description:
      "Conversational Phase0 specification builder with CSR framework validation. Integrates with LISA to produce validated, agent-ready project specifications.",
    category: "automation",
    techStack: ["Python", "Claude API"],
  },
  {
    name: "Project Ops",
    description:
      "Plug-and-play project state management for AI-assisted development. Clone, init, delete. It keeps agent workspaces clean and reproducible.",
    category: "tooling",
    techStack: ["Bash", "Git", "CLI"],
    github: "https://github.com/craigdanielk/project-ops",
  },
  {
    name: "Email Agent",
    description:
      "Property management email automation. Processes tenant communications, extracts action items, and routes responses.",
    category: "automation",
    techStack: ["Python", "Claude API", "Gmail API"],
  },
  {
    name: "Gravity Claw",
    description:
      "Specialised automation agent handling task extraction and execution across the system. Part of the agent army infrastructure.",
    category: "automation",
    techStack: ["Python", "Claude API"],
  },
  {
    name: "Fractal OS",
    description:
      "Recursive operating system framework for self-organising agent architectures. Explores fractal patterns for scalable multi-agent coordination.",
    category: "ai-infrastructure",
    techStack: ["TypeScript", "Python"],
    github: "https://github.com/craigdanielk/fractal-os",
  },
];

export const categoryLabels: Record<PortfolioRepo["category"], string> = {
  "ai-infrastructure": "AI Infrastructure",
  automation: "Automation",
  "web-platform": "Web Platform",
  tooling: "Tooling",
};
