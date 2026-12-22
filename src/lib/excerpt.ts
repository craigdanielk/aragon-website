/** Some excerpts were cut off mid-word when they were generated. End those on a whole sentence or word. */
export function cleanExcerpt(raw: string): string {
  const text = raw.replace(/[*_`]{1,2}([^*_`]+)[*_`]{1,2}/g, "$1").trim();
  if (!text.endsWith("...")) return text;
  const cut = text.slice(0, -3);
  const sentence = cut.match(/^.*[.!?](?=\s)/)?.[0];
  if (sentence && sentence.length > 60) return sentence;
  return cut.replace(/[\s,;:\u2014-]+\S*$/, "") + "\u2026";
}
