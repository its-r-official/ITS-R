import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
export async function POST(req: Request) {
  try {
    const body=await req.json(); const username=String(body.username??"").trim().toLowerCase(); const password=String(body.password??"");
    if(!username||!password) return NextResponse.json({error:"Enter username and password."},{status:400});
    const {data,error}=await getSupabase().rpc("login_member",{p_username:username,p_password:password});
    if(error) return NextResponse.json({error:error.message},{status:401});
    const response=NextResponse.json({ok:true});
    response.cookies.set("eb_session",data.session_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*30});
    return response;
  } catch { return NextResponse.json({error:"Could not sign in. Check server configuration."},{status:500}); }
}
