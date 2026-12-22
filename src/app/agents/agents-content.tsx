import { AgentCard, Container, PageHeader } from "@/design/components";
import type { Agent } from "@/lib/agents";
import { studioSection } from "@/lib/aurelix/section";

/** Grouped by job. Anything not listed lands in the last group, so a new agent never goes missing. */
const GROUPS = [
  { title: "Deciding", intro: "What happens next, in what order, and who gets it.", slugs: ["sovereign", "prism", "forge", "compass", "planner"] },
  { title: "Doing", intro: "The part you can point at afterwards.", slugs: ["executor", "aragon", "kira", "deliver", "scribe"] },
  { title: "Knowing", intro: "Finding things out, and not forgetting them.", slugs: ["lore", "atlas", "sage", "recon"] },
  { title: "Checking", intro: "Saying no, or at least saying something.", slugs: ["verify", "heartbeat", "pulse"] },
  { title: "Special duties", intro: "Only when asked.", slugs: ["meta-sovereign", "sovereign-r17"] },
];

/** Small groups share a row of five. */
const SPAN: Record<number, string> = { 2: "lg:col-span-2", 3: "lg:col-span-3" };

export function AgentsContent({ agents }: { agents: Agent[] }) {
  const listed = new Set(GROUPS.flatMap((g) => g.slugs));
  const groups = GROUPS.map((g, i) => ({
    ...g,
    agents: [
      ...g.slugs.flatMap((slug) => agents.find((a) => a.slug === slug) ?? []),
      ...(i === GROUPS.length - 1 ? agents.filter((a) => !listed.has(a.slug)) : []),
    ],
  }));

  return (
    <Container className="pb-24">
      <PageHeader title="The crew">
        {agents.length} agents, each with one job and its own coat of arms. Heraldry was invented so you could tell who
        was who inside identical armour, which turns out to be the same problem.
      </PageHeader>
      <div className="grid gap-x-6 gap-y-16 sm:gap-y-20 lg:grid-cols-5">
        {groups.map((g) => (
          <section key={g.title} {...studioSection(g.title.toLowerCase().replace(" ", "-"))} className={SPAN[g.agents.length] ?? "lg:col-span-5"}>
            <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="text-title">{g.title}</h2>
              <p className="text-fg-muted">{g.intro}</p>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-[repeat(auto-fill,minmax(11.5rem,1fr))]">
              {g.agents.map((agent) => (
                <AgentCard key={agent.slug} agent={agent} note={agent.status === "beta" ? "Beta" : undefined} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
