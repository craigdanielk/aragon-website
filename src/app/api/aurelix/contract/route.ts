import { buildContract } from "@/lib/aurelix/contract";
import { loadSitePages } from "@/lib/load-site-pages";

// Publishing refreshes this at once; the timer is the safety net.
export const revalidate = 300;

export async function GET() {
  return Response.json(buildContract(await loadSitePages()));
}
