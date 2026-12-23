import Link from "next/link";
import { Container, Mon } from "@/design/components";
import { agentItems, getPostItems, projectItems, toolItems } from "@/store/catalogue";
import { collections, type CollectionId } from "@/store/collections";
import { studioSection } from "@/lib/aurelix/section";

export const metadata = {
  title: "Collections",
  description: "Client builds, the Trend Digital suite, products, agent systems, writing, agents and tools.",
  alternates: { canonical: "/collections" },
};
export const revalidate = 300;

export default async function CollectionsPage() {
  const all = [...projectItems, ...(await getPostItems()), ...agentItems, ...toolItems];
  const count = (id: CollectionId) => all.filter((i) => i.collection === id).length;
  return (
    <Container className="pb-20 sm:pb-28">
      <h1 {...studioSection("intro")} className="pt-10 pb-8 text-heading sm:pt-16 sm:pb-10 sm:text-[3.5rem] sm:leading-none sm:tracking-[-0.05em]">Collections</h1>
      <ul {...studioSection("collections")} className="border-t border-contour">
        {[...collections, { id: "all" as const, name: "The whole wall", line: "Every build, every post and every agent, in one place.", href: "/collections/all", crest: "all" }].map((c) => (
          <li key={c.id} className="border-b border-line">
            <Link href={c.href} className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-5 py-5 sm:grid-cols-[4.5rem_1fr_1.4fr_auto] sm:gap-8">
              <Mon id={c.crest} className="w-full transition-transform duration-slow ease-out group-hover:rotate-45" />
              <h2 className="text-lead font-semibold tracking-[-0.02em] underline-offset-4 group-hover:underline sm:text-title">{c.name}</h2>
              <p className="text-fg-muted max-sm:hidden">{c.line}</p>
              <span className="text-title font-normal tabular-nums">{c.id === "all" ? all.length - toolItems.length : count(c.id)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}
