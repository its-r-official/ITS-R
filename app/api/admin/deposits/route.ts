import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-session";
import { getSupabase } from "@/lib/supabase";
export async function POST(req:Request) {
 const admin=await getAdmin(); if(!admin) return NextResponse.json({error:"Admin session expired."},{status:401});
 try {
  const body=await req.json(); const id=String(body.depositId??""); const action=String(body.action??"");
  if(!/^[0-9a-f-]{36}$/i.test(id)||!["verify","reject"].includes(action)) return NextResponse.json({error:"Invalid request."},{status:400});
  const fn=action==="verify"?"admin_verify_deposit_secure":"admin_reject_deposit_secure";
  const {data,error}=await getSupabase().rpc(fn,{p_session_token:admin.sessionToken,p_deposit_id:id});
  if(error) return NextResponse.json({error:error.message},{status:400});
  return NextResponse.json({ok:true,data});
 } catch { return NextResponse.json({error:"Could not process deposit request."},{status:400}); }
}
