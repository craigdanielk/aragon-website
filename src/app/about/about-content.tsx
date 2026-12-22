import { AgentCard, ButtonLink, Container, PageHeader, Prose, TextLink } from "@/design/components";
import { agents, getAgent } from "@/lib/agents";
import { CONTACT_EMAIL, GITHUB_URL } from "@/lib/site";
import { studioSection } from "@/lib/aurelix/section";

const introduced = ["sovereign", "forge", "executor", "verify", "aragon", "sage"];

export function AboutContent() {
  return (
    <>
      <Container>
        <PageHeader title="It started with lawn bowls">
          I am Craig. I am an AI systems architect in Cape Town, and the only human on this team.
        </PageHeader>
      </Container>

      <Container {...studioSection("story")} className="grid gap-x-16 gap-y-12 pb-16 sm:pb-24 lg:grid-cols-[1.7fr_1fr]">
        <Prose>
          <p>
            I am building North Star, a system of AI agents that plans its own sprints, writes most of its own content
            and deploys its own code. It also watches itself through a 3D graph, which is less useful than it sounds and
            much nicer to look at.
          </p>
          <p>
            By day I am a front-end developer at R17 Ventures, building Shopify stores. By night, and most weekends, I
            work on the agents: getting them to share one memory, follow a written brief, and finish things without me
            standing over them. The last one is still the hard part.
          </p>
          <h2>Before the agents</h2>
          <p>
            There was Champion Grip, a grip for lawn bowls. It went from a local idea to worldwide distribution through a
            partnership with Henselite Australia, the sport&apos;s leading equipment manufacturer.
          </p>
          <p>
            It taught me that one person can design, make and sell a real product. The approach has not changed much
            since: start with an odd idea, build it yourself, ship it, and fix what turns out to be wrong.
          </p>
          <h2>This site</h2>
          <p>
            A.R.A.G.O.N. stands for Automated RAG Orchestrated Narratives, and yes, it is a mouthful. It is both the
            engine that drafts these posts from development logs and the place they end up.
          </p>
          <p>
            Everything here comes from actual work: debugging sessions, decisions, costs, tools that disappointed me.
            What worked, what did not, and the numbers where I have them.
          </p>
        </Prose>
        <aside className="grid content-start gap-4 lg:pt-1">
          <h2 className="text-title">Get in touch</h2>
          <p className="text-fg-muted">
            Email is best. If you have a specific problem, the consultation page asks the questions I would ask anyway.
          </p>
          <ul className="grid gap-2">
            <li>
              <TextLink href={`mailto:${CONTACT_EMAIL}`} className="break-all">{CONTACT_EMAIL}</TextLink>
            </li>
            <li>
              <TextLink href={GITHUB_URL}>GitHub</TextLink>
            </li>
          </ul>
          <ButtonLink href="/consultation" className="mt-2 justify-self-start">Start a consultation</ButtonLink>
        </aside>
      </Container>

      <section {...studioSection("team")} className="bg-sunken py-14 sm:py-24">
        <Container>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[1.75rem] leading-tight font-[660] tracking-[-0.022em] sm:text-heading">The rest of the team</h2>
            <TextLink href="/agents" variant="standalone">All {agents.length} agents</TextLink>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-6">
            {introduced.flatMap((slug) => getAgent(slug) ?? []).map((a) => (
              <AgentCard key={a.slug} agent={a} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
