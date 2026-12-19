import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
export async function POST(req:Request) {
 try {
  const body=await req.json(); const username=String(body.username??"").trim(); const password=String(body.password??"");
  if(!username||!password) return NextResponse.json({error:"Enter username and password."},{status:400});
  const {data,error}=await getSupabase().rpc("admin_login",{p_username:username,p_password:password});
  if(error||!data?.session_token) return NextResponse.json({error:"Admin sign-in failed. Check credentials."},{status:401});
  const response=NextResponse.json({ok:true});
  response.cookies.set("eb_admin_session",data.session_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/admin",maxAge:60*60*12});
  return response;
 } catch { return NextResponse.json({error:"Could not sign in."},{status:500}); }
}
