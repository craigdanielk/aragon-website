import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Progress of one build request, for whoever holds its unguessable link. */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ error: "Missing brief id parameter" }, { status: 400 });
  const notFound = NextResponse.json({ error: "Brief not found" }, { status: 404 });
  if (!UUID.test(id)) return notFound;

  const supabase = getSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  const { data, error } = await supabase
    .from("phase0_intakes")
    .select("id, status")
    .eq("id", id)
    .eq("proposal->>source", "aurelix-intake")
    .maybeSingle();
  if (error) {
    console.error("Aurelix status error:", error.code, error.message);
    return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 });
  }
  if (!data) return notFound;
  return NextResponse.json({
    id: data.id,
    name: "Aurelix build request",
    status: data.status === "new" ? "QUEUED" : "CLAIMED",
    summary: "We have your request and will email you when there is something to see.",
  });
}
