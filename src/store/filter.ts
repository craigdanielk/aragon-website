import type { Item } from "./catalogue";
import { statusLabel, type ProjectStatus } from "./projects";
import { TOOLS, isTool, type ToolId } from "./tools";

export const SORTS = { featured: "Featured", name: "Name, A to Z", newest: "Newest first" } as const;
export type Sort = keyof typeof SORTS;
export const TYPES = { project: "Projects", post: "Writing", agent: "Agents" } as const;
export type TypeFilter = keyof typeof TYPES;

export interface Filters {
  type?: TypeFilter;
  tool?: ToolId;
  status?: ProjectStatus;
  sort: Sort;
}

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

/** Reads filters from the address. Anything unknown is ignored, so an old link still opens. */
export function parseFilters(params: Params): Filters {
  const type = one(params.type);
  const tool = one(params.tool);
  const status = one(params.status);
  const sort = one(params.sort);
  return {
    type: type && Object.hasOwn(TYPES, type) ? (type as TypeFilter) : undefined,
    tool: tool && isTool(tool) ? tool : undefined,
    status: status && Object.hasOwn(statusLabel, status) ? (status as ProjectStatus) : undefined,
    sort: sort && Object.hasOwn(SORTS, sort) ? (sort as Sort) : "featured",
  };
}

const dateOf = (i: Item) => (i.kind === "post" ? i.post.date : "");

export function applyFilters(items: Item[], f: Filters): Item[] {
  const out = items.filter(
    (i) =>
      (!f.type || i.kind === f.type) &&
      (!f.tool || (i.kind === "project" && i.project.tools.includes(f.tool))) &&
      (!f.status || (i.kind === "project" && i.project.status === f.status)),
  );
  if (f.sort === "name") return out.sort((a, b) => a.name.localeCompare(b.name));
  if (f.sort === "newest") return out.sort((a, b) => dateOf(b).localeCompare(dateOf(a)));
  return out;
}

/** The choices that would show something, given what is in the collection. */
export function filterOptions(items: Item[]) {
  const projects = items.flatMap((i) => (i.kind === "project" ? [i.project] : []));
  const count = <T,>(all: T[]) => all.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map<T, number>());
  const kinds = count(items.map((i) => i.kind));
  const tools = count(projects.flatMap((p) => p.tools));
  const statuses = count(projects.map((p) => p.status));
  return {
    type: (Object.keys(TYPES) as TypeFilter[]).filter((t) => kinds.has(t)).map((t) => ({ value: t, label: `${TYPES[t]} (${kinds.get(t)})` })),
    tool: [...tools].sort((a, b) => b[1] - a[1]).map(([t, n]) => ({ value: t, label: `${TOOLS[t].name} (${n})` })),
    status: [...statuses].map(([s, n]) => ({ value: s, label: `${statusLabel[s]} (${n})` })),
  };
}
