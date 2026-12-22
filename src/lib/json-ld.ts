/** Titles can contain anything, so "<" is escaped to stop a value closing the script tag early. */
export const jsonLd = (schema: object) => JSON.stringify(schema).replace(/</g, "\\u003c");
