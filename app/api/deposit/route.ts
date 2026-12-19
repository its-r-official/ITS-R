import { NextResponse } from "next/server";
import { getMember } from "@/lib/session";
import { getSupabase } from "@/lib/supabase";

const methods = new Set(["jazzcash", "easypaisa", "bank"]);

export async function POST(request: Request) {
  const member = await getMember();
  if (!member) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  try {
    const body = await request.json();
    const planId = Number(body.planId);
    const method = String(body.method ?? "");
    const reference = String(body.reference ?? "").trim();

    if (!Number.isSafeInteger(planId) || planId < 1) {
      return NextResponse.json({ error: "Choose a valid plan." }, { status: 400 });
    }
    if (!methods.has(method)) {
      return NextResponse.json({ error: "Choose a supported payment method." }, { status: 400 });
    }
    if (reference.length < 6 || reference.length > 100) {
      return NextResponse.json({ error: "Enter a transaction reference between 6 and 100 characters." }, { status: 400 });
    }

    const { data, error } = await getSupabase().rpc("submit_deposit_request", {
      p_session_token: member.sessionToken,
      p_plan_id: planId,
      p_method: method,
      p_reference: reference
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: "The request could not be processed. Please try again." }, { status: 400 });
  }
}
