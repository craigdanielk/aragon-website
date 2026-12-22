export interface Searchable {
  name: string;
  haystack: string;
}

/** Every word must appear somewhere. A name that starts with the query comes first, then names that contain it. */
export function rank<T extends Searchable>(items: T[], query: string): T[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  if (!words.length) return [];
  const phrase = words.join(" ");
  const score = (i: T) => {
    const name = i.name.toLowerCase();
    if (name === phrase) return 4;
    if (name.startsWith(phrase)) return 3;
    if (name.includes(phrase)) return 2;
    return words.every((w) => name.includes(w)) ? 1 : 0;
  };
  return items
    .filter((i) => words.every((w) => i.haystack.includes(w)))
    .map((item) => ({ item, s: score(item) }))
    .sort((a, b) => b.s - a.s)
    .map(({ item }) => item);
}
