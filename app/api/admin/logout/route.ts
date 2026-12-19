import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSupabase } from "@/lib/supabase";
export async function POST() {
 const jar=await cookies(); const token=jar.get("eb_admin_session")?.value;
 if(token) await getSupabase().rpc("admin_logout",{p_session_token:token});
 const response=NextResponse.json({ok:true});
 response.cookies.set("eb_admin_session","",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/admin",maxAge:0});
 return response;
}
