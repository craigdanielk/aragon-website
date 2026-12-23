import type { Metadata } from "next";
import { AgentChip, ButtonLink, Container, Logo, LogoMark, Mon, PageHeader, PostCard, Section, Table, TextLink, crestAbout } from "@/design/components";
import { color, contrast, contrastPairs, elevation, font, motion, radius, space, type, type ColorRole } from "@/design/tokens";
import { agents } from "@/lib/agents";
import { getBlogPosts, toCard } from "@/lib/content";
import { Seal } from "@/store/components/seal";
import { LiveExamples } from "./live-examples";
import { studioSection } from "@/lib/aurelix/section";

export const metadata: Metadata = {
  title: "Brand kit",
  description: "The Aragon brand: logo, colours, type, voice, crests, and the components everything is built from.",
};

const palette: { title: string; note: string; roles: ColorRole[] }[] = [
  { title: "Paper", note: "Back to front. In the dark, the same four steps are ink.", roles: ["sunken", "canvas", "raised", "overlay"] },
  { title: "Ink", note: "Three tiers. If a fourth seems necessary, cut something.", roles: ["fg", "fg-muted", "fg-subtle"] },
  { title: "Seal red", note: "Rare on purpose. It stamps work I have opened and checked, and nothing else.", roles: ["seal", "on-seal", "seal-text"] },
  { title: "Status", note: "For things that need attention. Healthy is plain text.", roles: ["success", "warning", "danger", "info"] },
  { title: "Lines", note: "The contour goes around things you can open. The others divide and hold.", roles: ["contour", "line", "line-strong", "line-control"] },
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
  { id: "agents", label: "Crests" },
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
          Everything Aragon looks and sounds like, in one place. This page is drawn from the same tokens and components as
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

      <div id="logo" {...studioSection("logo")} className="border-y border-contour bg-raised">
        <Container className="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.2fr]">
          <LogoMark className="mx-auto w-44 sm:w-64" />
          <div className="grid gap-4">
            <h2 className="text-heading">Four bars in a circle</h2>
            <p className="max-w-[48ch] text-lead text-fg-muted">
              The real Aragon has carried upright bars on its coat of arms since the twelfth century. Here they are cut out
              of an ink disc, the way a Japanese family crest is, so the mark sits with the crests of the agents.
            </p>
          </div>
        </Container>
      </div>

      <Section {...studioSection("logo-versions")}>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="grid h-44 place-items-center rounded-panel border border-contour bg-raised"><Logo className="text-title" /></div>
          <div className="grid h-44 place-items-center rounded-panel border border-contour bg-raised"><Logo mono className="text-title" /></div>
          <div className="grid h-44 place-items-center rounded-panel border border-contour bg-raised">
            <div className="flex items-end gap-6">
              <LogoMark className="size-20" />
              <LogoMark className="size-10" />
              <LogoMark className="size-5" />
            </div>
          </div>
        </div>
        <div className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-2">
          <div>
            <h3 className="mb-2 font-semibold">Do</h3>
            <ul className="list-disc space-y-1 pl-5 text-fg-muted">
              <li>Leave a gap around the logo at least as wide as half the disc.</li>
              <li>Use the outline version where only one colour is available.</li>
              <li>Use the mark alone when it is smaller than 20 pixels.</li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-semibold">Do not</h3>
            <ul className="list-disc space-y-1 pl-5 text-fg-muted">
              <li>Recolour the mark. It is ink on paper, or paper on ink.</li>
              <li>Write the name with full stops in running text. It is a name, not an acronym you have to spell.</li>
              <li>Add a glow. It has been tried.</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section id="colour" tone="sunken" title="Colour" intro="Each swatch shows light on the left and dark on the right. Every neutral is warm, so there is no plain grey.">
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

      <Section id="type" title="Type" intro="Three voices. The site speaks in Geist, people and agents speak in Source Serif, and machines speak in Geist Mono.">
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

      <Section id="space" tone="sunken" title="Space and depth" intro="Space groups things. A dark contour marks what you can open. Shadows only appear when something lifts.">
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
                    <span className="block h-20 border border-contour bg-raised" style={{ borderRadius: r.px }} />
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

      <Section id="motion" title="Motion" intro="Things move when you touch them: a card lifts, a crest turns, a tile opens. Nothing moves on its own. All of it stops if your system asks for less motion.">
        <ul className="grid gap-4 sm:grid-cols-3">
          {Object.entries(motion.duration).map(([name, d]) => (
            <li key={name} className="group rounded-panel border border-contour bg-raised p-6">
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

      <Section id="agents" title="Crests" intro="One per agent and one per collection, drawn in a circle with plain geometry, after the Japanese mon. Each says what its owner does. They come in one colour, so they work at 20 pixels and at 300.">
        <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <li key={a.slug} className="flex items-center gap-4">
              <Mon id={a.slug} className="size-16" />
              <div>
                <p className="font-semibold">{a.name}</p>
                <p className="text-small text-fg-muted first-letter:uppercase">{crestAbout(a.slug)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex items-center gap-6 border-t border-contour pt-8">
          <Seal className="size-20" />
          <p className="max-w-[52ch] text-fg-muted">The seal goes on work that is live, and only after I have opened the address and seen it answer. It is never decoration.</p>
        </div>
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
