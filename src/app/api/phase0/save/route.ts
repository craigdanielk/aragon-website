import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { clip, isEmail, isForeignOrigin, isRateLimited, readJson } from "@/lib/server/request-guard";

interface SaveRequest {
  businessName: string;
  contactEmail: string;
  conversationHistory: Array<{ role: string; content: string }>;
  apqcMap: Record<string, unknown> | null;
  gaps: Record<string, unknown> | null;
  proposal: Record<string, unknown> | null;
}

export async function POST(request: Request) {
  try {
    if (isForeignOrigin(request)) {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }
    if (isRateLimited(request, "phase0-save", 10)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }
    const read = await readJson(request, 512 * 1024);
    if (!read.ok) {
      return NextResponse.json({ error: read.error }, { status: read.status });
    }
    const body = (read.value ?? {}) as SaveRequest;

    if (!isEmail(body.contactEmail) || !Array.isArray(body.conversationHistory)) {
      return NextResponse.json(
        { error: "Email and conversation history required" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();

    if (!supabase) {
      // If Supabase is not configured, log and return success anyway
      console.error("Phase0 intake was not saved: database not configured");
      return NextResponse.json({ saved: true, id: null });
    }

    const { data, error } = await supabase
      .from("phase0_intakes")
      .insert({
        business_name: clip(body.businessName, 200) || null,
        contact_email: body.contactEmail,
        conversation_history: body.conversationHistory,
        apqc_map: body.apqcMap || null,
        gaps: body.gaps || null,
        proposal: body.proposal || null,
        status: "new",
        updated_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Failed to save intake" },
        { status: 500 }
      );
    }

    console.log(`[Phase0 Notification] New intake ${data.id}`);

    return NextResponse.json({ saved: true, id: data.id });
  } catch (error) {
    console.error("Phase0 save error:", error);
    return NextResponse.json(
      { error: "Failed to save" },
      { status: 500 }
    );
  }
}
