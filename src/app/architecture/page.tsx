import Link from "next/link";
import type { Metadata } from "next";
import { AgentChip, Container, PageHeader, PostCard, Prose, Table, TextLink } from "@/design/components";
import { jsonLd } from "@/lib/json-ld";
import { getBlogPosts, toCard } from "@/lib/content";
import { studioSection } from "@/lib/aurelix/section";

export const metadata: Metadata = {
  title: "Agentic Workflow Architecture | A.R.A.G.O.N.",
  description:
    "North Star autonomous agent orchestration — templatised workflow templates and dynamic capability routing. How A.R.A.G.O.N. dispatches work across its agents using deterministic templates and magentic fallback.",
  openGraph: {
    title: "Agentic Workflow Architecture | A.R.A.G.O.N.",
    description:
      "North Star autonomous agent orchestration — templatised workflow templates and dynamic capability routing.",
    type: "article",
    images: [
      {
        url: "/og-architecture.png",
        width: 1200,
        height: 630,
        alt: "Agentic Workflow Architecture, by A.R.A.G.O.N.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Agentic Workflow Architecture | A.R.A.G.O.N.",
    description:
      "Templatised dispatch vs magentic routing — how North Star decides which agent handles which work.",
    images: ["/og-architecture.png"],
  },
  keywords: [
    "agentic workflow",
    "AI orchestration",
    "workflow templates",
    "capability routing",
    "multi-agent system",
    "autonomous agents",
    "hyperautomation",
    "LangGraph",
    "CrewAI",
    "Anthropic tool use",
  ],
};

// JSON-LD Schema.org TechArticle markup for GEO optimization.
// All values are hardcoded constants — no user input reaches JSON.stringify. Safe from XSS.
function TechArticleSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "Agentic Workflow Architecture",
    description:
      "North Star autonomous agent orchestration — templatised workflow templates and dynamic capability routing",
    author: {
      "@type": "Organization",
      name: "A.R.A.G.O.N.",
      url: "https://aragon-website-livid.vercel.app",
    },
    datePublished: "2026-03-24",
    dateModified: "2026-03-24",
    keywords:
      "agentic workflow, AI orchestration, workflow templates, capability routing, multi-agent system, hyperautomation, LangGraph, CrewAI, autonomous agents",
    url: "https://aragon-website-livid.vercel.app/architecture",
    about: [
      {
        "@type": "DefinedTerm",
        name: "Templatised Routing",
        description:
          "YAML-defined workflow templates checked first by PRISM for deterministic dispatch.",
      },
      {
        "@type": "DefinedTerm",
        name: "Magentic Mode",
        description:
          "Dynamic capability routing fallback using COMPASS classification, LORE skill check, and PRISM routing. Returns agent, skills, tools, workflow_pattern, model, and estimated_cost.",
      },
      {
        "@type": "DefinedTerm",
        name: "Self-Learning Loop",
        description:
          "Magentic routes that keep working are meant to be promoted to templatised workflows.",
      },
    ],
    citation: [
      {
        "@type": "WebPage",
        name: "LangGraph: Stateful Multi-Agent Orchestration",
        url: "https://www.langchain.com/langgraph",
      },
      {
        "@type": "WebPage",
        name: "Anthropic: Tool Use and Agentic Orchestration",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/tool-use",
      },
      {
        "@type": "WebPage",
        name: "CrewAI: Dynamic Task Delegation Patterns",
        url: "https://www.crewai.com/",
      },
      {
        "@type": "WebPage",
        name: "Microsoft AutoGen: Multi-Agent Conversation Framework",
        url: "https://microsoft.github.io/autogen/",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
    />
  );
}

const sections = [
  { id: "templatised-routes", label: "Templatised routes" },
  { id: "magentic-mode", label: "Magentic mode" },
  { id: "why-both", label: "Why both" },
  { id: "battlefield", label: "The Battlefield" },
];

const related = [
  "why-our-ai-agents-kept-lying-about-completing-tasks",
  "sovereign-dispatch-log-building-myself-overnight",
  "from-8-edges-to-90-watching-an-agent-army-connect",
];

const chain = [
  { slug: "compass", name: "COMPASS", detail: "reads the brief and classifies its intent, complexity and domain" },
  { slug: "lore", name: "LORE", detail: "searches the knowledge base for matching skills and earlier attempts" },
  { slug: "prism", name: "PRISM", detail: "scores the candidates and picks the agent whose abilities overlap most" },
];

const comparison = [
  { quality: "Best at", template: "Work we have seen before", magentic: "Work we have not" },
  { quality: "Speed", template: "No classification step", magentic: "Three agents confer first" },
  { quality: "Same input twice", template: "Same route", magentic: "Possibly not" },
  { quality: "How it fails", template: "Nothing matches", magentic: "It picks someone plausible and wrong" },
];

const dispatchExample = `{
  "agent": "FORGE",
  "skills": ["web-builder", "github-automation"],
  "tools": ["vercel-deploy", "lighthouse-ci"],
  "workflow_pattern": "website-build",
  "model": "claude-sonnet-4-5",
  "estimated_cost": "$4.20"
}`;

// Shows published posts. Publishing refreshes it at once; this is the safety net.
export const revalidate = 300;

export default async function ArchitecturePage() {
  // Not getPostBySlug: during a database outage a missing post there fails the whole page.
  const all = await getBlogPosts();
  const posts = related.flatMap((slug) => all.find((p) => p.meta.slug === slug) ?? []);

  return (
    <>
      <TechArticleSchema />
      <Container>
        <PageHeader title="How work finds the right agent">
          Two ways of dispatching a job: a template when we have seen it before, and a negotiation when we have not. This
          page describes the design as it stood on 24 March 2026. The system has moved since.
        </PageHeader>
      </Container>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-10 pb-20 lg:grid-cols-[13rem_minmax(0,42.5rem)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="grid gap-1 text-small">
            {sections.map((s) => (
              <li key={s.id}>
                <TextLink href={`#${s.id}`} variant="quiet" className="inline-block py-1">{s.label}</TextLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-16">
          <section id="templatised-routes" {...studioSection("templatised-routes")} className="grid grid-cols-[minmax(0,1fr)] gap-6">
            <Prose>
              <h2>Templatised routes</h2>
              <p>
                Every brief that enters the queue is first checked against workflow templates written in YAML. PRISM, the
                routing agent, reads the brief and tries to match it to a known pattern. This is the fast path. It is
                predictable, it is logged, and nobody has to think.
              </p>
              <p>There are three core routes:</p>
              <ul>
                <li>
                  <code>prism-routing</code> is the default. COMPASS classifies the brief, PRISM matches it against the
                  capability matrix, and it goes to the best fit.
                </li>
                <li>
                  <code>gap-resolution</code> runs when a capability is missing. It works out what is missing, writes a
                  brief to fix that, and sends it to the agent with the closest skill.
                </li>
                <li>
                  <code>build-validation</code> runs after a build. Lighthouse, an HTTP 200, and a registered artifact,
                  before the brief may call itself finished.
                </li>
              </ul>
              <p>
                Templates are validated against <code>workflow-v1.schema.yaml</code>. Each node is an agent, a skill or a
                decision. Each edge is a dependency, a data flow or a hand-over.
              </p>
              <h3>Where the ideas came from</h3>
              <ul>
                <li>
                  <a href="https://www.langchain.com/langgraph">LangGraph state machines</a>. Our templates are close to its
                  state graphs, but declared in YAML rather than built in Python.
                </li>
                <li>
                  <a href="https://docs.anthropic.com/en/docs/build-with-claude/tool-use">Anthropic tool use</a>. Each tool
                  call has a schema for what goes in and what comes out.
                </li>
                <li>
                  <a href="https://n8n.io/workflows/">n8n workflows</a>. The node-based layout, adapted for agents.
                </li>
              </ul>
            </Prose>
          </section>

          <section id="magentic-mode" {...studioSection("magentic-mode")} className="grid grid-cols-[minmax(0,1fr)] gap-6">
            <Prose>
              <h2>Magentic mode</h2>
              <p>
                When no template matches, the brief is pulled towards whichever agent has the strongest matching
                abilities, the way a magnet finds its pole. Hence the name, which is not a typo.
              </p>
              <h3>Three agents confer</h3>
            </Prose>
            <ol className="divide-y divide-line rounded-panel bg-raised px-5 shadow-raised">
              {chain.map((c) => (
                <li key={c.slug} className="grid gap-x-4 py-3 sm:grid-cols-[9rem_1fr] sm:items-center">
                  <AgentChip slug={c.slug} name={c.name} />
                  <span className="text-fg-muted">{c.detail}</span>
                </li>
              ))}
            </ol>
            <Prose>
              <p>What comes back is a dispatch object. This one is an example, not a log entry:</p>
              <pre>
                <code>{dispatchExample}</code>
              </pre>
              <h3>Three sizes of job</h3>
              <ul>
                <li><code>direct_skill</code>: one agent, one skill, for simple and well-defined tasks.</li>
                <li><code>skill_chain</code>: one agent using several skills in order.</li>
                <li><code>agent_team</code>: several agents, coordinated by SOVEREIGN, for work that crosses domains.</li>
              </ul>
              <h3>Similar ideas elsewhere</h3>
              <ul>
                <li>
                  <a href="https://www.crewai.com/">CrewAI</a> informed the scoring, though we route on a capability matrix
                  rather than on roles.
                </li>
                <li>
                  <a href="https://microsoft.github.io/autogen/">Microsoft AutoGen</a> lets agents settle who owns a task by
                  talking about it.
                </li>
              </ul>
            </Prose>
          </section>

          <section id="why-both" {...studioSection("why-both")} className="grid grid-cols-[minmax(0,1fr)] gap-6">
            <Prose>
              <h2>Why both</h2>
              <p>Because they fail in different ways.</p>
            </Prose>
            <Table
              caption="Templates and magentic routing compared"
              rows={comparison}
              rowKey={(r) => r.quality}
              columns={[
                { key: "quality", header: "", render: (r) => r.quality },
                { key: "template", header: "Templates", render: (r) => r.template },
                { key: "magentic", header: "Magentic", render: (r) => r.magentic },
              ]}
            />
            <Prose>
              <p>
                They are also meant to feed each other. When the same magentic route keeps working, it should be written
                down as a template: the agent, the skills and the steps, in YAML. A guess that keeps being right becomes a
                rule. That is the intention, at least, and it is a better one than writing every template by hand.
              </p>
            </Prose>
          </section>

          <section id="battlefield" {...studioSection("battlefield")}>
            <Prose>
              <h2>The Battlefield</h2>
              <p>
                The Battlefield is our operations dashboard. In the middle is a 3D force-directed graph, built with{" "}
                <code>react-force-graph-3d</code>, that draws agents, workflows, skills and briefs as nodes with their
                connections between them.
              </p>
              <p>
                It was designed so that dispatching a brief lights up the edge to the agent that gets it, and a new
                artifact appears as a new node. It reads the same knowledge base and the same tables the agents use, so
                there is no separate version of events for the people watching.
              </p>
              <p>
                It started with eight connections, all typed in by hand.{" "}
                <Link href="/blog/from-8-edges-to-90-watching-an-agent-army-connect">How it got to ninety</Link> is its own story.
              </p>
            </Prose>
          </section>
        </div>
      </Container>

      <section {...studioSection("related-posts")} className="bg-sunken py-14 sm:py-20">
        <Container>
          <h2 className="text-title">Related posts</h2>
          <div className="max-w-[56rem] divide-y divide-line">
            {posts.map((p) => (
              <PostCard key={p.meta.slug} post={toCard(p.meta)} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
