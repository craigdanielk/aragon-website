import type { MetadataRoute } from "next";
import { getBlogPosts } from "@/lib/content";
import { agents } from "@/lib/agents";
import { SITE_URL as BASE_URL } from "@/lib/site";
import { workflows } from "@/lib/workflows";
import { collections } from "@/store/collections";
import { projects } from "@/store/projects";
import { toolIds } from "@/store/tools";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogPosts = await getBlogPosts();

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/agents`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/workflows`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/builds`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/consultation`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/conversations`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/architecture`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/open-source`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/brand`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
  ];

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${BASE_URL}/blog/${post.meta.slug}`,
    lastModified: new Date(post.meta.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const agentPages: MetadataRoute.Sitemap = agents.map((agent) => ({
    url: `${BASE_URL}/agents/${agent.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const workflowPages: MetadataRoute.Sitemap = workflows.map((wf) => ({
    url: `${BASE_URL}/workflows/${wf.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const storePages: MetadataRoute.Sitemap = [
    ...["/collections", "/collections/all", "/tools", ...collections.map((c) => c.href).filter((h) => h.startsWith("/collections/"))].map((p) => ({ url: `${BASE_URL}${p}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${BASE_URL}/products/${p.id}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...toolIds.map((id) => ({ url: `${BASE_URL}/tools/${id}`, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];

  return [...staticPages, ...storePages, ...blogPages, ...agentPages, ...workflowPages];
}
