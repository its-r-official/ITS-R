import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
export async function POST() {
  const jar=await cookies(); const token=jar.get("eb_session")?.value;
  if(token) await getSupabase().rpc("logout_member",{p_session_token:token});
  const response=NextResponse.json({ok:true}); response.cookies.set("eb_session","",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:0}); return response;
}
