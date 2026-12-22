import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { clip, isEmail, isForeignOrigin, isRateLimited, readJson } from "@/lib/server/request-guard";

const refuse = (status: number, error: string) => NextResponse.json({ error }, { status });

/**
 * Records a build request for a person to look at. Nothing a visitor sends
 * starts work by itself, and login details are never stored.
 */
export async function POST(request: Request) {
  if (isForeignOrigin(request)) return refuse(403, "Not allowed");
  if (isRateLimited(request, "aurelix-submit", 5)) return refuse(429, "Too many requests. Please try again later.");
  const read = await readJson(request, 32 * 1024);
  if (!read.ok) return refuse(read.status, read.error);
  const body = (read.value ?? {}) as Record<string, unknown>;

  const targetUrl = clip(body.target_url, 500);
  const clientName = clip(body.client_name, 200);
  if (!targetUrl) return refuse(400, "target_url is required");
  if (!clientName || !isEmail(body.client_email)) return refuse(400, "client_name and client_email are required");
  const list = (value: unknown) =>
    (Array.isArray(value) ? value : []).slice(0, 30).map((v) => clip(v, 300)).filter(Boolean);

  const supabase = getSupabaseClient();
  if (!supabase) return refuse(503, "Database unavailable");

  const { data, error } = await supabase
    .from("phase0_intakes")
    .insert({
      business_name: clientName,
      contact_email: body.client_email,
      conversation_history: [],
      proposal: {
        source: "aurelix-intake",
        target_url: targetUrl,
        industry_preset: clip(body.industry_preset, 60) || "ecommerce",
        design_references: list(body.design_references),
        required_features: list(body.required_features),
        nice_to_have: clip(body.nice_to_have, 4000),
      },
      status: "new",
    })
    .select("id")
    .single();

  if (error) {
    console.error("Aurelix intake was not saved:", error.code, error.message);
    return refuse(500, "Failed to submit intake");
  }
  return NextResponse.json({ success: true, brief_id: data.id, status: "QUEUED" });
}
