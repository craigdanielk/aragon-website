import { ogImage } from "@/lib/og-image";

export const dynamic = "force-static";

/** The address the architecture page has always pointed at. Until now there was nothing there. */
export function GET() {
  return ogImage("How work finds the right agent");
}
