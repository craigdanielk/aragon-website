/**
 * Marks an element as a section on the Aurelix Studio canvas:
 *   <section {...studioSection("latest-writing")}>
 * The same key goes in the page's entry in src/lib/site-pages.ts.
 */
export const studioSection = (key: string) => ({ "data-aurelix-section-key": key });
