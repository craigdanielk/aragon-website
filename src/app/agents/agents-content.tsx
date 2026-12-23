import { Container } from "@/design/components";
import { agentItems } from "@/store/catalogue";
import { CollectionHeader } from "@/store/components/collection-header";
import { ItemGrid } from "@/store/components/item-card";
import { studioSection } from "@/lib/aurelix/section";

/** Grouped by job. Anything not listed lands in the last group, so a new agent never goes missing. */
const GROUPS = [
  { title: "Deciding", intro: "What happens next, in what order, and who gets it.", slugs: ["sovereign", "prism", "forge", "compass", "planner"] },
  { title: "Doing", intro: "The part you can point at afterwards.", slugs: ["executor", "aragon", "kira", "deliver", "scribe"] },
  { title: "Knowing", intro: "Finding things out, and not forgetting them.", slugs: ["lore", "atlas", "sage", "recon"] },
  { title: "Checking", intro: "Saying no, or at least saying something.", slugs: ["verify", "heartbeat", "pulse"] },
  { title: "Special duties", intro: "Only when asked.", slugs: ["meta-sovereign"] },
];

export function AgentsContent() {
  const listed = new Set(GROUPS.flatMap((g) => g.slugs));
  const groups = GROUPS.map((g, i) => ({
    ...g,
    items: [
      ...g.slugs.flatMap((slug) => agentItems.find((a) => a.id === slug) ?? []),
      ...(i === GROUPS.length - 1 ? agentItems.filter((a) => !listed.has(a.id)) : []),
    ],
  }));

  return (
    <Container className="pb-20 sm:pb-28">
      <CollectionHeader
        crest="agents"
        name="Agents"
        line={`${agentItems.length} of them, each with one job and its own crest. A crest has to work at any size and still say who it is, which is most of what I ask of an agent.`}
      />
      <div className="grid gap-12 sm:gap-16">
        {groups.map((g) => (
          <section key={g.title} {...studioSection(g.title.toLowerCase().replace(" ", "-"))} className="border-t border-contour pt-4">
            <div className="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="text-lead font-semibold tracking-[-0.02em]">{g.title}</h2>
              <p className="text-small text-fg-muted">{g.intro}</p>
            </div>
            <ItemGrid items={g.items} columns="small" />
          </section>
        ))}
      </div>
    </Container>
  );
}
