import type { Metadata } from "next";
import { ButtonLink, Container, EmptyState } from "@/design/components";
import { getCatalogue, search } from "@/store/catalogue";
import { collections } from "@/store/collections";
import { ItemGrid } from "@/store/components/item-card";
import { SearchField } from "@/store/components/search-field";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 100) ?? "";
  const results = q ? search(await getCatalogue(), q) : [];
  const tools = results.filter((r) => r.kind === "tool");
  const rest = results.filter((r) => r.kind !== "tool");

  return (
    <Container className="pb-20 sm:pb-28">
      <h1 className="pt-10 text-heading sm:pt-16">{q ? `Results for "${q}"` : "Search"}</h1>
      <form action="/search" role="search" className="mt-6 mb-8 flex max-w-xl gap-2">
        <SearchField defaultValue={q} autoFocus={!q} />
        <button className="h-12 rounded-control bg-accent-fill px-5 text-small font-medium text-on-accent hover:bg-accent-fill-hover">Search</button>
      </form>
      {q && results.length > 0 && <p className="mb-6 border-t border-contour pt-4 text-small text-fg-muted">{results.length} {results.length === 1 ? "match" : "matches"}</p>}
      {rest.length > 0 && <ItemGrid items={rest} level={2} />}
      {tools.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-title">Tools</h2>
          <ItemGrid items={tools} columns="small" />
        </section>
      )}
      {!results.length && (
        <EmptyState title={q ? "Nothing on the wall matches that" : "Look for a project, a post, an agent or a tool"} action={<ButtonLink href="/collections/all" variant="secondary">See the whole wall</ButtonLink>}>
          {q ? "Try one word, or start from a collection: " : "Or start from a collection: "}
          {collections.map((c) => c.name).join(", ")}.
        </EmptyState>
      )}
    </Container>
  );
}
