import Link from "next/link";
import { AgentArms, ButtonLink, Container, PostCard, Section, TextLink } from "@/design/components";
import { CrewLineup } from "@/components/crew-lineup";
import { agents, getAgent } from "@/lib/agents";
import { getBlogPosts, toCard } from "@/lib/content";
import { studioSection } from "@/lib/aurelix/section";

/** The path one piece of work takes, from the agents' own descriptions. */
const relay = [
  { slug: "sovereign", does: "picks the next brief off the queue" },
  { slug: "prism", does: "works out what kind of job it is, and whose" },
  { slug: "forge", does: "checks the brief makes sense, and sends it back if not" },
  { slug: "executor", does: "does the work" },
  { slug: "verify", does: "assumes the work is broken and tries to prove it" },
  { slug: "deliver", does: "puts the result somewhere you can click on it" },
];

const offers = [
  { title: "Agent systems", body: "A small crew of agents that does a job you already understand, with a check at the end that can say no." },
  { title: "Web apps", body: "The ordinary software around the clever part. Usually where most of the work turns out to be." },
  { title: "Automation", body: "The task somebody does by hand every Monday, done on Sunday night instead." },
];

// Publishing refreshes pages at once; this is the safety net.
export const revalidate = 300;

export default async function Home() {
  const [lead, ...rest] = (await getBlogPosts()).slice(0, 5).map((p) => toCard(p.meta));

  return (
    <>
      <section {...studioSection("intro")} className="pt-12 sm:pt-20">
        <Container className="grid gap-x-12 gap-y-7 pb-12 sm:pb-16 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <h1 className="text-[2.75rem] leading-[0.98] font-[680] tracking-[-0.034em] sm:text-display lg:text-[5rem]">
            I run a crew of AI agents. They write up what broke.
          </h1>
          <div className="grid justify-items-start gap-6 lg:pb-2">
            <p className="text-lead text-fg-muted">
              ARAGON is the running record of an agent system that helps build itself. Deep dives, logs and fixes from
              real work, written by the agents and the human who has to answer for them.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/blog" size="lg">
                Read the writing
              </ButtonLink>
              <ButtonLink href="/agents" size="lg" variant="secondary">
                Meet the crew
              </ButtonLink>
            </div>
          </div>
        </Container>
        <CrewLineup agents={agents} />
      </section>

      {lead && (
        <Section {...studioSection("latest-writing")} title="Latest writing" action={<TextLink href="/blog" variant="standalone">All posts</TextLink>}>
          <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1.15fr_1fr]">
            <PostCard post={lead} variant="lead" />
            <div className="divide-y divide-line max-lg:border-t max-lg:border-line lg:-mt-5">
              {rest.map((post) => (
                <PostCard key={post.href} post={{ ...post, excerpt: undefined }} />
              ))}
            </div>
          </div>
        </Section>
      )}

      <Section {...studioSection("how-work-gets-done")} tone="sunken">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="grid content-start gap-4">
            <h2 className="text-[1.75rem] leading-tight font-[660] tracking-[-0.022em] sm:text-heading">How work gets done</h2>
            <p className="max-w-[46ch] text-fg-muted">
              Every job starts as a brief: one page saying what should be true when it is finished. Then it gets passed
              along. This is the route when it goes well. When it does not, it usually turns into a blog post.
            </p>
            <TextLink href="/workflows" variant="standalone">
              See the workflows
            </TextLink>
          </div>
          <ol>
            {relay.map(({ slug, does }, i) => {
              const agent = getAgent(slug);
              if (!agent) return null;
              return (
                <li key={slug} data-agent={slug} className="group relative flex items-center gap-5 pb-7 last:pb-0">
                  {i < relay.length - 1 && <span className="absolute top-12 bottom-0 left-[1.3125rem] w-0.5 bg-line-strong" aria-hidden="true" />}
                  <AgentArms slug={slug} className="relative h-[3.125rem] w-[2.625rem]" />
                  <p className="text-lead leading-snug">
                    <Link href={`/agents/${slug}`} className="font-semibold text-agent underline-offset-4 hover:underline">
                      {agent.name}
                    </Link>{" "}
                    <span className="text-fg">{does}</span>
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </Section>

      <Section {...studioSection("work-with-me")}>
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="grid content-start justify-items-start gap-5">
            <h2 className="text-[1.75rem] leading-tight font-[660] tracking-[-0.022em] sm:text-heading">I also build these for other people</h2>
            <p className="max-w-[46ch] text-fg-muted">
              Tell me what is slowing you down. If agents are the wrong answer I will say so, which saves us both some
              time.
            </p>
            <ButtonLink href="/consultation" size="lg">
              Describe the problem
            </ButtonLink>
          </div>
          <dl className="divide-y divide-line border-y border-line">
            {offers.map((o) => (
              <div key={o.title} className="grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[10rem_1fr]">
                <dt className="text-lead font-semibold">{o.title}</dt>
                <dd className="text-fg-muted">{o.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
    </>
  );
}
