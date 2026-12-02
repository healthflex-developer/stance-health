import { NextResponse } from "next/server";
import { sheetCredentialsConfigured } from "@/lib/google-sheets";
import { saveHebbalWaitlistLead } from "@/lib/hebbal-waitlist-sheet";

export const runtime = "nodejs";

function digits(value: unknown) {
  let mobile = String(value || "").replace(/\D/g, "");
  if (mobile.length === 12 && mobile.startsWith("91")) mobile = mobile.slice(2);
  else if (mobile.length === 11 && mobile.startsWith("0")) mobile = mobile.slice(1);
  return mobile;
}

export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const name = String(body.name || "").trim().slice(0, 120);
  const phone = digits(body.phone);
  if (!name || !/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "A name and a valid 10-digit mobile number are required" }, { status: 400 });
  }

  if (!sheetCredentialsConfigured()) {
    console.error("Hebbal waitlist save failed: Google sheet credentials are not configured");
    return NextResponse.json(
      { error: "Lead storage is not configured. Add Google sheet credentials on the server." },
      { status: 503 },
    );
  }

  try {
    await saveHebbalWaitlistLead({ name, phone });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Hebbal waitlist save failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not save the sign-up" }, { status: 500 });
  }
}
