import type { Metadata } from "next";
import { AgentArms, AgentChip, ButtonLink, Container, Logo, LogoMark, PageHeader, PostCard, Section, Table, TextLink, agentArms } from "@/design/components";
import { BARS, SHIELD } from "@/design/components/logo";
import { color, contrast, contrastPairs, elevation, font, motion, radius, space, type, type ColorRole } from "@/design/tokens";
import { agents } from "@/lib/agents";
import { getBlogPosts, toCard } from "@/lib/content";
import { LiveExamples } from "./live-examples";
import { studioSection } from "@/lib/aurelix/section";

export const metadata: Metadata = {
  title: "Brand kit",
  description: "The ARAGON brand: logo, colours, type, voice, agent coats of arms, and the components everything is built from.",
};

const palette: { title: string; note: string; roles: ColorRole[] }[] = [
  { title: "Surfaces", note: "Back to front. Depth comes from these four steps.", roles: ["sunken", "canvas", "raised", "overlay"] },
  { title: "Text", note: "Three tiers. If a fourth seems necessary, cut something.", roles: ["fg", "fg-muted", "fg-subtle"] },
  { title: "Green", note: "Signal is the brand. Accent is the same green, adjusted until it can be read.", roles: ["signal", "accent", "accent-fill", "accent-soft"] },
  { title: "Status", note: "For things that need attention. Healthy is plain text.", roles: ["success", "warning", "danger", "info"] },
  { title: "Lines", note: "Used sparingly. The last one is for form controls.", roles: ["line", "line-strong", "line-control"] },
];

const voice = [
  { rule: "Say what happened", yes: "The daemon died four times. Here is why.", no: "Unlocking resilient, always-on automation." },
  { rule: "Include the bad part", yes: "It worked, and it cost more than I had planned.", no: "A seamless overnight run." },
  { rule: "Admit what you do not know", yes: "I think this is the cause. I have not proved it.", no: "The definitive guide to agent reliability." },
  { rule: "Give the number or drop the claim", yes: "35 briefs in one evening.", no: "10x your output." },
];

const jump = [
  { id: "logo", label: "Logo" },
  { id: "colour", label: "Colour" },
  { id: "type", label: "Type" },
  { id: "space", label: "Space and depth" },
  { id: "motion", label: "Motion" },
  { id: "voice", label: "Voice" },
  { id: "agents", label: "Agents" },
  { id: "components", label: "Components" },
];

const ratio = (fg: ColorRole, bg: ColorRole, theme: "light" | "dark") => contrast(color[fg][theme], color[bg][theme]);

// Shows published posts. Publishing refreshes it at once; this is the safety net.
export const revalidate = 300;

export default async function BrandPage() {
  const post = (await getBlogPosts())[0];

  return (
    <>
      <Container>
        <PageHeader title="Brand kit">
          Everything ARAGON looks and sounds like, in one place. This page is drawn from the same tokens and components as
          the rest of the site, so it cannot fall out of date without the site going with it.
        </PageHeader>
        <div className="flex flex-wrap items-center gap-3 pb-10">
          <ButtonLink href="/brand/aragon-tokens.json" download size="lg">Download tokens (JSON)</ButtonLink>
          <ButtonLink href="/brand/aragon-mark.svg" download size="lg" variant="secondary">Download the mark (SVG)</ButtonLink>
        </div>
        <nav aria-label="On this page" className="pb-6">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-small">
            {jump.map((j) => (
              <li key={j.id}>
                <TextLink href={`#${j.id}`} variant="quiet" className="inline-block py-1">{j.label}</TextLink>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <div id="logo" {...studioSection("logo")} className="bg-signal text-on-signal">
        <Container className="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.2fr]">
          <svg viewBox="0 0 32 37" className="mx-auto w-44 sm:w-64" role="img" aria-label="The ARAGON mark: a shield with four upright bars">
            <path d={SHIELD} className="fill-on-signal" />
            <path d={BARS} className="fill-signal stroke-signal" strokeWidth="0.2" />
          </svg>
          <div className="grid gap-4">
            <h2 className="text-heading">Four bars on a shield</h2>
            <p className="max-w-[48ch] text-lead">
              The real Aragon has carried upright bars on its coat of arms since the twelfth century, in red and gold.
              Ours are the green of an old terminal, because that is where this started.
            </p>
          </div>
        </Container>
      </div>

      <Section {...studioSection("logo-versions")}>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="grid h-44 place-items-center rounded-panel bg-raised shadow-raised"><Logo className="text-title" /></div>
          <div className="grid h-44 place-items-center rounded-panel bg-raised shadow-raised"><Logo mono className="text-title" /></div>
          <div className="grid h-44 place-items-center rounded-panel bg-raised shadow-raised">
            <div className="flex items-end gap-6">
              <LogoMark className="h-20 w-auto" />
              <LogoMark className="h-10 w-auto" />
              <LogoMark className="h-5 w-auto" />
            </div>
          </div>
        </div>
        <div className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-2">
          <div>
            <h3 className="mb-2 font-semibold">Do</h3>
            <ul className="list-disc space-y-1 pl-5 text-fg-muted">
              <li>Leave a gap around the logo at least as wide as one shield.</li>
              <li>Use the outline version where only one colour is available.</li>
              <li>Use the mark alone when it is smaller than 20 pixels.</li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Do not</h3>
            <ul className="list-disc space-y-1 pl-5 text-fg-muted">
              <li>Recolour the bars. Other colours belong to the agents.</li>
              <li>Write the name with full stops in running text. A.R.A.G.O.N. is for page titles.</li>
              <li>Add a glow. It has been tried.</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section id="colour" tone="sunken" title="Colour" intro="Each swatch shows light on the left and dark on the right. Neutrals lean slightly green, so there is no plain grey.">
        <div className="grid gap-10">
          {palette.map((group) => (
            <div key={group.title} className="grid gap-x-10 gap-y-4 lg:grid-cols-[14rem_1fr]">
              <div>
                <h3 className="font-semibold">{group.title}</h3>
                <p className="text-small text-fg-muted">{group.note}</p>
              </div>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {group.roles.map((role) => (
                  <li key={role}>
                    <span className="flex h-20 overflow-hidden rounded-panel ring-1 ring-line-strong" aria-hidden="true">
                      <span className="flex-1" style={{ background: color[role].light }} />
                      <span className="flex-1" style={{ background: color[role].dark }} />
                    </span>
                    <span className="mt-2 block text-small font-medium">{role}</span>
                    <span className="block font-mono text-meta text-fg-subtle">{color[role].light} {color[role].dark}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14">
          <h3 className="mb-2 text-title">Contrast</h3>
          <p className="mb-5 max-w-[62ch] text-fg-muted">
            Worked out from the tokens when this page is built. The design check, which runs with the linter, fails if any pair drops below its minimum.
          </p>
          <Table
            caption="Contrast ratios"
            rows={contrastPairs}
            rowKey={(p) => p.fg + p.bg}
            columns={[
              { key: "use", header: "Used for", render: (p) => p.use },
              { key: "pair", header: "Pair", hideOnMobile: true, render: (p) => `${p.fg} on ${p.bg}` },
              { key: "min", header: "Needs", align: "right", render: (p) => p.min },
              { key: "light", header: "Light", align: "right", render: (p) => ratio(p.fg, p.bg, "light").toFixed(1) },
              { key: "dark", header: "Dark", align: "right", render: (p) => ratio(p.fg, p.bg, "dark").toFixed(1) },
            ]}
          />
        </div>
      </Section>

      <Section id="type" title="Type" intro="Three voices. The site speaks in Archivo, people and agents speak in Source Serif, and machines speak in Geist Mono.">
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-3">
          <p className="font-sans text-heading">Show me the plan.</p>
          <p className="font-serif text-heading font-normal italic">No, the whole plan.</p>
          <p className="font-mono text-heading font-normal">exit code 1</p>
          {Object.entries(font).map(([name, f]) => (
            <p key={name} className="-mt-5 text-small text-fg-muted">{f.use}</p>
          ))}
        </div>
        <ul className="mt-12 divide-y divide-line border-y border-line">
          {Object.entries(type).reverse().map(([name, t]) => (
            <li key={name} className="grid items-baseline gap-x-8 gap-y-1 py-4 sm:grid-cols-[1fr_16rem]">
              <span className="truncate" style={{ fontSize: Math.min(t.size, 64), lineHeight: 1.15, letterSpacing: `${t.tracking}em`, fontWeight: t.weight }}>
                {name}
              </span>
              <span className="text-small text-fg-muted">
                <span className="font-mono text-meta">{t.size}px</span> {t.use}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="space" tone="sunken" title="Space and depth" intro="Space groups things. Surfaces and shadows separate them. Borders are for form controls and lists.">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h3 className="mb-4 font-semibold">Spacing</h3>
            <ul className="grid gap-1.5">
              {Object.values(space).map((px) => (
                <li key={px} className="flex items-center gap-4">
                  <span className="w-10 text-right font-mono text-meta text-fg-subtle">{px}</span>
                  <span className="h-3 rounded-sm bg-accent" style={{ width: px }} />
                </li>
              ))}
            </ul>
          </div>
          <div className="grid content-start gap-10">
            <div>
              <h3 className="mb-4 font-semibold">Corners</h3>
              <ul className="flex flex-wrap gap-6">
                {Object.entries(radius).map(([name, r]) => (
                  <li key={name} className="w-36">
                    <span className="block h-20 bg-raised shadow-raised" style={{ borderRadius: r.px }} />
                    <span className="mt-3 block text-small font-medium">{name}, {r.px}px</span>
                    <span className="block text-small text-fg-muted">{r.use}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-4 font-semibold">Shadows</h3>
              <ul className="flex flex-wrap gap-6">
                {(Object.keys(elevation) as (keyof typeof elevation)[]).map((name) => (
                  <li key={name} className="w-36">
                    <span className="block h-20 rounded-panel bg-overlay" style={{ boxShadow: `var(--ar-shadow-${name})` }} />
                    <span className="mt-3 block text-small font-medium">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section id="motion" title="Motion" intro="One entrance per page, and it belongs to the agents. Everything else only moves when you touch it. All of it stops if your system asks for less motion.">
        <ul className="grid gap-4 sm:grid-cols-3">
          {Object.entries(motion.duration).map(([name, d]) => (
            <li key={name} className="group rounded-panel bg-raised p-6 shadow-raised">
              <span className="mb-6 block h-10 rounded-control bg-sunken">
                <span
                  className="block h-10 w-10 rounded-control bg-accent transition-[margin] group-hover:ml-[calc(100%-2.5rem)]"
                  style={{ transitionDuration: `${d.ms}ms`, transitionTimingFunction: motion.easing.out.value }}
                />
              </span>
              <span className="font-semibold">{name}, {d.ms} ms</span>
              <span className="block text-small text-fg-muted">{d.use}. Hover to see it.</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="voice" tone="sunken" title="Voice" intro="The Reluctant Expert: knows the subject, would rather not make a speech about it. Dry, specific, and honest about the messy middle.">
        <ul className="grid gap-y-8">
          {voice.map((v) => (
            <li key={v.rule} className="grid gap-x-10 gap-y-3 md:grid-cols-[14rem_1fr_1fr]">
              <h3 className="font-semibold">{v.rule}</h3>
              <p className="font-serif text-lead"><span className="block font-sans text-small font-medium text-accent">Do</span>{v.yes}</p>
              <p className="font-serif text-lead text-fg-muted"><span className="block font-sans text-small font-medium text-danger">Do not</span>{v.no}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-[62ch] text-fg-muted">
          Write &ldquo;I&rdquo; when Craig did it. Start with the problem. Skip exclamation marks. Never use game-changer,
          revolutionary, guru or ninja, unless quoting somebody who should have known better.
        </p>
      </Section>

      <Section id="agents" title="Agents" intro="Each agent has a cloth colour, a pattern and an emblem that says what its job is. Text in an agent's colour is lightened or darkened per theme until it passes AA. Use the shield up to about 64 pixels and the portrait above that.">
        <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <li key={a.slug} data-agent={a.slug} className="flex gap-4">
              <AgentArms slug={a.slug} className="h-16 w-auto" />
              <div>
                <p className="font-semibold text-agent">{a.name}</p>
                <p className="text-small text-fg-muted first-letter:uppercase">{agentArms[a.slug]?.blazon}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="components" title="Components" intro="Working examples, imported from the same library the site uses. The data in them is made up.">
        <LiveExamples />
        {post && (
          <div className="grid gap-x-10 gap-y-4 border-t border-line py-8 lg:grid-cols-[10rem_1fr]">
            <h3 className="font-semibold">Post and agent links</h3>
            <div>
              <PostCard post={toCard(post.meta)} headingLevel={3} />
              <div className="flex flex-wrap gap-x-4">
                {["forge", "sage", "kira"].map((s) => <AgentChip key={s} slug={s} name={s.toUpperCase()} />)}
              </div>
            </div>
          </div>
        )}
      </Section>
    </>
  );
}
