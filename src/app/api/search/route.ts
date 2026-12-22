import { NextResponse } from "next/server";
import { getCatalogue } from "@/store/catalogue";
import { getCollection } from "@/store/collections";

// Never cached, so a post that is taken down stops being findable at once.
export const dynamic = "force-dynamic";

/** The index the header's search box reads once, the first time it is opened. */
export async function GET() {
  const items = (await getCatalogue()).map(({ kind, id, name, line, href, collection, haystack }) => ({
    kind, id, name, line, href, group: getCollection(collection)?.name ?? "", haystack,
  }));
  return NextResponse.json(items, { headers: { "Cache-Control": "no-store" } });
}
