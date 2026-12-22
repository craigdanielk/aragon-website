import type { MetadataRoute } from "next";
import { loadSitePages } from "@/lib/load-site-pages";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await loadSitePages()).flatMap(({ route, search }) =>
    search
      ? {
          url: route === "/" ? SITE_URL : SITE_URL + route,
          lastModified: search.updated ? new Date(search.updated) : new Date(),
          changeFrequency: search.changeFrequency,
          priority: search.priority,
        }
      : []
  );
}
