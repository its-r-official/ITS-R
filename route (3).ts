import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const displayName = String(body.displayName ?? "").trim();
    const username = String(body.username ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (displayName.length < 2 || displayName.length > 80) return NextResponse.json({error:"Enter a valid full name."},{status:400});
    if (!/^[a-z0-9_]{4,24}$/.test(username)) return NextResponse.json({error:"Username must be 4–24 letters, numbers or underscores."},{status:400});
    if (password.length < 10 || password.length > 128) return NextResponse.json({error:"Password must be at least 10 characters."},{status:400});
    const {data,error}=await getSupabase().rpc("register_member",{p_username:username,p_display_name:displayName,p_password:password});
    if(error) return NextResponse.json({error:error.message},{status:400});
    const response=NextResponse.json({ok:true,recovery_code:data.recovery_code});
    response.cookies.set("eb_session",data.session_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*30});
    return response;
  } catch { return NextResponse.json({error:"Could not create account. Check server configuration."},{status:500}); }
}
