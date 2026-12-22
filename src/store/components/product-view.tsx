import Link from "next/link";
import { ButtonLink } from "@/design/components/button";
import { cx } from "@/design/components/cx";
import { formatDate } from "@/design/components/post-card";
import { Mon } from "@/design/components/mon";
import { getPostBySlug } from "@/lib/content";
import { getCollection } from "../collections";
import { CHECKED_ON, statusLabel, type Project } from "../projects";
import { TOOLS, type Tool } from "../tools";
import { ProjectPicture } from "./item-card";
import { Print } from "./print";
import { Seal } from "./seal";
import { ToolMark } from "./tool-mark";

/** Posts that tell the story behind a project. Shown only while the post is published. */
const STORIES: Record<string, string> = {
  "north-star": "supabase-brief-queue-pattern",
  aurelix: "aurelix-skill-extraction-unlocking-a-pipeline",
  aragon: "aragon-geo-strategy",
};

async function getStory(id: string) {
  if (!STORIES[id]) return null;
  // The project page stands without its story, so a database outage only hides the link.
  return getPostBySlug("blog", STORIES[id]).catch(() => null);
}

const standing: Record<Project["status"], string> = {
  live: `Opened and working on ${formatDate(CHECKED_ON)}`,
  private: "In use, behind a sign-in",
  internal: "Runs my own work, with no public address",
};

/** Pictures on the left, the facts and one clear action on the right. */
export async function ProductView({ project: p, headingId, modal }: { project: Project; headingId?: string; modal?: boolean }) {
  const story = await getStory(p.id);
  const collection = getCollection(p.collection)!;
  const facts = [
    ["Role", p.role],
    ["Year", p.year],
    ["Status", `${statusLabel[p.status]}. ${standing[p.status]}.`],
  ];
  const wide = p.shots.slice(1);

  return (
    <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-[1.2fr_1fr]">
      {/* On a phone the facts come straight after the first picture, and the other pictures last. */}
      <div className="gap-3 sm:gap-5 max-lg:contents lg:grid">
        <figure>
          <div className="overflow-hidden rounded-panel border border-contour">
            <ProjectPicture project={p} sizes="(min-width: 1360px) 680px, (min-width: 1024px) 50vw, 92vw" priority />
          </div>
          {p.shots[0] && p.status !== "live" && <figcaption className="mt-2 text-meta text-fg-subtle">{p.shots[0].caption}</figcaption>}
        </figure>
        {wide.length > 0 && (
          <div className={cx("grid gap-3 max-lg:order-last sm:gap-5", wide.length > 1 && "sm:grid-cols-2")}>
            {wide.map((s) => (
              <figure key={s.file}>
                <div className="overflow-hidden rounded-panel border border-contour">
                  <Print shot={s} sizes="(min-width: 1024px) 330px, (min-width: 640px) 45vw, 92vw" />
                </div>
                <figcaption className="mt-2 text-meta text-fg-subtle">{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      <div className={cx("grid gap-7", !modal && "lg:sticky lg:top-24")}>
        <div className="grid gap-4">
          <Link href={collection.href} className="inline-flex items-center gap-2 justify-self-start text-small text-fg-muted underline-offset-4 hover:text-fg hover:underline">
            <Mon id={collection.crest} className="size-5" />
            {collection.name}
          </Link>
          <div className="flex items-start justify-between gap-6">
            <h1 id={headingId} className="text-heading text-balance">{p.name}</h1>
            {p.status === "live" && <Seal className="mt-1 size-11 rotate-3" />}
          </div>
          <p className="text-lead text-fg-muted text-pretty">{p.line}</p>
        </div>

        <div className="grid gap-2 sm:flex sm:flex-wrap">
          {p.live ? (
            <ButtonLink href={p.live.href} size="lg">{p.live.href.startsWith("/") ? p.live.label : "Open live site"}</ButtonLink>
          ) : story ? (
            <ButtonLink href={`/blog/${story.meta.slug}`} size="lg">Read the story</ButtonLink>
          ) : null}
          <ButtonLink href="/consultation" size="lg" variant={p.live || story ? "secondary" : "primary"}>Ask for one like this</ButtonLink>
        </div>

        <p className="text-body leading-relaxed text-pretty">{p.built}</p>
        {story && p.live && (
          <p className="-mt-3 text-small text-fg-muted">
            The story behind it: <Link href={`/blog/${story.meta.slug}`} className="text-fg underline underline-offset-4">{story.meta.title}</Link>
          </p>
        )}

        <dl className="border-t border-contour text-small">
          {facts.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-3">
              <dt className="text-fg-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className="grid gap-3 py-4">
            <dt className="text-fg-muted">Built with</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {p.tools.map((id) => {
                  const t: Tool = TOOLS[id];
                  return (
                    <li key={id}>
                      <Link href={`/tools/${id}`} className="inline-flex h-9 items-center gap-2 rounded-control border border-line-strong bg-raised px-3 transition-colors duration-quick hover:border-contour">
                        {(t.icon || t.file) && <ToolMark id={id} colour className="size-4" />}
                        {t.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
