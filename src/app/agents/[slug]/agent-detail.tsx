import Link from "next/link";
import { AgentArms, AgentChip, AgentPortrait, Badge, ButtonLink, Container, EmptyState, PostCard, TextLink, agentArms } from "@/design/components";
import { agents, resolveAgents, type Agent } from "@/lib/agents";
import { getPostsForAgent, toCard } from "@/lib/content";
import { workflows } from "@/lib/workflows";
import { studioSection } from "@/lib/aurelix/section";

function Neighbours({ title, names, none }: { title: string; names: string[]; none: string }) {
  return (
    <div>
      <h3 className="mb-2 font-semibold">{title}</h3>
      {names.length ? (
        <ul className="flex flex-wrap gap-x-4">
          {resolveAgents(names).map((a) => (
            <li key={a.name}>
              <AgentChip slug={a.slug} name={a.name} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-fg-muted">{none}</p>
      )}
    </div>
  );
}

export async function AgentDetail({ agent }: { agent: Agent }) {
  const posts = await getPostsForAgent(agent.slug);
  const jobs = workflows.filter((w) => w.agents.some((a) => a.name === agent.name));
  const i = agents.indexOf(agent);
  const previous = agents[(i - 1 + agents.length) % agents.length];
  const next = agents[(i + 1) % agents.length];
  const blazon = agentArms[agent.slug]?.blazon;

  return (
    <div data-agent={agent.slug}>
      <header {...studioSection("intro")} className="bg-agent-soft">
        <Container className="grid gap-x-16 lg:grid-cols-[1.35fr_1fr]">
          <div className="grid content-center gap-6 pt-10 pb-8 lg:py-20">
            <TextLink href="/agents" variant="quiet" className="justify-self-start text-small">
              All agents
            </TextLink>
            <div className="grid gap-2">
              <h1 className="text-[2.5rem] leading-none font-[720] tracking-[-0.02em] break-words sm:text-display">{agent.name}</h1>
              <p className="flex flex-wrap items-center gap-3 text-lead font-medium text-agent">
                {agent.role}
                {agent.status !== "operational" && <Badge tone="warning">{agent.status === "beta" ? "Beta" : "Not built yet"}</Badge>}
              </p>
            </div>
            <blockquote className="max-w-[24ch] font-serif text-[1.75rem] leading-[1.25] italic sm:text-heading sm:leading-[1.2] sm:font-normal">
              {agent.voice}
            </blockquote>
          </div>
          <div className="mx-auto w-full max-w-[19rem] self-end sm:max-w-[22rem] lg:max-w-none">
            <AgentPortrait slug={agent.slug} label={agent.name} className="w-full" />
          </div>
        </Container>
      </header>

      <Container className="grid gap-x-16 gap-y-12 py-14 sm:py-20 lg:grid-cols-[1.35fr_1fr]">
        <div className="grid content-start gap-12">
          <section {...studioSection("own-words")}>
            <h2 className="mb-4 text-title">In its own words</h2>
            <p className="max-w-[60ch] font-serif text-[1.375rem] leading-[1.6]">{agent.soul}</p>
          </section>
          <section {...studioSection("purpose")}>
            <h2 className="mb-4 text-title">What it is for</h2>
            <p className="max-w-[62ch] text-fg-muted">{agent.description}</p>
          </section>
        </div>
        <div {...studioSection("abilities")} className="grid content-start gap-8">
          <section>
            <h2 className="mb-3 text-title">Can do</h2>
            <ul className="divide-y divide-line">
              {agent.capabilities.map((c) => (
                <li key={c} className="py-2">
                  {c}
                </li>
              ))}
            </ul>
          </section>
          <Neighbours title="Takes work from" names={agent.called_by} none="Nobody. It starts things." />
          <Neighbours title="Hands work to" names={agent.calls} none="Nobody. The work ends here." />
          {jobs.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold">Works on</h3>
              <ul>
                {jobs.map((w) => (
                  <li key={w.slug} className="py-1">
                    <TextLink href={`/workflows/${w.slug}`}>{w.name}</TextLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {blazon && (
            <p className="text-small text-fg-subtle">
              Arms: {blazon}.
            </p>
          )}
        </div>
      </Container>

      <section {...studioSection("posts")} className="bg-sunken py-14 sm:py-20">
        <Container>
          <h2 className="mb-2 text-[1.75rem] leading-tight font-[660] tracking-[-0.022em] sm:text-heading">Posts about {agent.name}</h2>
          {posts.length > 0 ? (
            <div className="max-w-[56rem] divide-y divide-line">
              {posts.map((p) => (
                <PostCard key={p.meta.slug} post={{ ...toCard(p.meta), agent: undefined }} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nobody has written about this one yet"
              className="mt-6 bg-raised"
              action={
                <ButtonLink href="/blog" variant="secondary">
                  Read the other posts
                </ButtonLink>
              }
            >
              Usually that means it has been behaving.
            </EmptyState>
          )}
        </Container>
      </section>

      <nav aria-label="More agents" {...studioSection("more-agents")}>
        <Container className="flex justify-between gap-4 py-8">
          {[previous, next].map((a, side) => (
            <Link
              key={a.slug}
              href={`/agents/${a.slug}`}
              data-agent={a.slug}
              className={`flex items-center gap-3 rounded-control py-2 text-small hover:underline ${side ? "flex-row-reverse text-right" : ""}`}
            >
              <AgentArms slug={a.slug} className="h-10 w-auto" />
              <span className="grid">
                <span className="text-fg-subtle">{side ? "Next" : "Previous"}</span>
                <span className="font-semibold">{a.name}</span>
              </span>
            </Link>
          ))}
        </Container>
      </nav>
    </div>
  );
}
