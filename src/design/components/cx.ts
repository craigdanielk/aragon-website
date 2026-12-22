export type ClassValue = string | false | null | undefined;

/** Joins class names, skipping anything falsy. */
export function cx(...parts: ClassValue[]): string {
  return parts.filter(Boolean).join(" ");
}
