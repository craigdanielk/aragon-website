import type { SitePage } from "../site-pages";

/** "latest-writing" reads as "Latest writing". */
const labelOf = (key: string) => key === "intro" ? "Introduction" : key.charAt(0).toUpperCase() + key.slice(1).replaceAll("-", " ");

/** The site's page list in the form the Aurelix Studio reads. */
export function buildContract(pages: SitePage[]) {
  return {
    projectId: "aragon",
    name: "Aragon",
    pages: pages.map(({ route, label, type, sections }) => ({
      slug: route === "/" ? "home" : route.slice(1).replaceAll("/", "--"),
      route,
      label,
      type,
      sections: [
        { key: "site-header", canonicalType: "HEADER", label: "Site header", editability: "code-owned" },
        ...sections.map((entry) => {
          const section = typeof entry === "string" ? { key: entry } : entry;
          return {
            key: section.key,
            canonicalType: section.type ?? (section.key === "intro" ? "HERO" : "FEATURE"),
            label: section.label ?? labelOf(section.key),
            editability: section.written ? "non-editable" : "code-owned",
          };
        }),
        { key: "site-footer", canonicalType: "FOOTER", label: "Site footer", editability: "code-owned" },
      ],
    })),
  };
}
