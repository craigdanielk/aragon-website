import { ogImage, ogSize } from "@/lib/og-image";

export const alt = "ARAGON: I run a crew of AI agents. They write up what broke.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage("I run a crew of AI agents. They write up what broke.");
}
