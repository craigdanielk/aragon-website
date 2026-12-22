import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/design/components";
import { jsonLd } from "@/lib/json-ld";
import { SITE_URL } from "@/lib/site";
import { projectItems } from "@/store/catalogue";
import { getCollection } from "@/store/collections";
import { getProject, projects } from "@/store/projects";
import { ItemGrid } from "@/store/components/item-card";
import { ProductView } from "@/store/components/product-view";
import { studioSection } from "@/lib/aurelix/section";

interface Props {
  params: Promise<{ slug: string }>;
}

// The story link depends on published posts. Publishing refreshes it at once; this is the safety net.
export const revalidate = 300;

export const generateStaticParams = () => projects.map((p) => ({ slug: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const image = p.shots[0] ? `/work/${p.shots[0].file}-1200.webp` : "/opengraph-image";
  return {
    title: p.name,
    description: `${p.line} ${p.built}`,
    alternates: { canonical: `/products/${p.id}` },
    openGraph: { title: p.name, description: p.line, images: [{ url: image }] },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const collection = getCollection(p.collection)!;
  // The rest of the collection first, then work that shares the most tools.
  const shared = (i: (typeof projectItems)[number]) => (i.kind === "project" ? i.project.tools.filter((t) => p.tools.includes(t)).length : 0);
  const related = projectItems
    .filter((i) => i.id !== p.id)
    .sort((a, b) => Number(b.collection === p.collection) - Number(a.collection === p.collection) || shared(b) - shared(a))
    .slice(0, 4);

  // CreativeWork, not Product: nothing here has a price.
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.name,
    description: p.line,
    url: `${SITE_URL}/products/${p.id}`,
    dateCreated: p.year,
    creator: { "@type": "Person", name: "Craig Kunte" },
    ...(p.live?.href.startsWith("http") && { sameAs: p.live.href }),
  };

  return (
    <Container className="pt-6 pb-20 sm:pt-10 sm:pb-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <div {...studioSection("intro")}>
        <ProductView project={p} />
      </div>
      <section {...studioSection("related")} className="mt-20 sm:mt-28">
        <h2 className="mb-6 text-title">{related.every((r) => r.collection === p.collection) ? `More from ${collection.name}` : "You may also want to see"}</h2>
        <ItemGrid items={related} />
      </section>
    </Container>
  );
}
