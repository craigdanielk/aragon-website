import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "@/lib/site";

export async function POST() {
  return NextResponse.json(
    { error: `This form is no longer available; please email ${CONTACT_EMAIL} instead.` },
    { status: 410 }
  );
}
