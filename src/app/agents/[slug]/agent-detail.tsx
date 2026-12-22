import Link from "next/link";
import { AgentChip, Badge, ButtonLink, Container, EmptyState, Mon, TextLink, crestAbout } from "@/design/components";
import { agents, resolveAgents, type Agent } from "@/lib/agents";
import { getPostsForAgent } from "@/lib/content";
import { workflows } from "@/lib/workflows";
import { postItem } from "@/store/catalogue";
import { ItemGrid } from "@/store/components/item-card";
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
  const about = crestAbout(agent.slug);

  return (
    <div>
      <Container {...studioSection("intro")} className="grid items-start gap-x-14 gap-y-8 pt-6 sm:pt-10 lg:grid-cols-[1fr_1.35fr]">
        <figure className="grid gap-2">
          <div className="grid aspect-square place-items-center rounded-panel border border-contour bg-raised">
            <Mon id={agent.slug} label={about && `${agent.name}'s crest: ${about}`} className="w-3/5" />
          </div>
          {about && <figcaption className="text-meta text-fg-subtle">Crest: {about}.</figcaption>}
        </figure>
        <div className="grid gap-6 lg:py-8">
          <TextLink href="/agents" variant="quiet" className="inline-flex items-center gap-2 justify-self-start text-small">
            All agents
          </TextLink>
          <div className="grid gap-3">
            <h1 className="text-heading break-words sm:text-display">{agent.name}</h1>
            <p className="flex flex-wrap items-center gap-3 text-lead text-fg-muted">
              {agent.role}
              {agent.status !== "operational" && <Badge>{agent.status === "beta" ? "Beta" : "Not built yet"}</Badge>}
            </p>
          </div>
          <blockquote className="max-w-[28ch] font-serif text-title leading-[1.3] font-normal italic sm:text-[2rem]">{agent.voice}</blockquote>
        </div>
      </Container>

      <Container className="grid gap-x-16 gap-y-12 py-14 sm:py-20 lg:grid-cols-[1.35fr_1fr]">
        <div className="grid content-start gap-12">
          <section {...studioSection("own-words")}>
            <h2 className="mb-4 text-title">In its own words</h2>
            <p className="max-w-[60ch] font-serif text-lead leading-[1.6]">{agent.soul}</p>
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
        </div>
      </Container>

      <section {...studioSection("posts")} className="border-t border-contour py-12 sm:py-16">
        <Container>
          <h2 className="mb-6 text-title">Posts about {agent.name}</h2>
          {posts.length > 0 ? (
            <ItemGrid items={posts.map((p) => postItem(p.meta))} />
          ) : (
            <EmptyState
              title="Nobody has written about this one yet"
              className="bg-raised"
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

      <nav aria-label="More agents" {...studioSection("more-agents")} className="border-t border-contour">
        <Container className="flex justify-between gap-4 py-8">
          {[previous, next].map((a, side) => (
            <Link
              key={a.slug}
              href={`/agents/${a.slug}`}
              className={`flex items-center gap-3 rounded-control py-2 text-small hover:underline ${side ? "flex-row-reverse text-right" : ""}`}
            >
              <Mon id={a.slug} className="size-10" />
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
