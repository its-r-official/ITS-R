import {NextResponse} from "next/server";
import {getAdmin} from "@/lib/admin-session";
import {getSupabase} from "@/lib/supabase";
export async function POST(req:Request){
 const admin=await getAdmin();if(!admin)return NextResponse.json({error:"Admin session expired."},{status:401});
 try{const body=await req.json();const current=String(body.currentPassword??"");const next=String(body.newPassword??"");if(next.length<14)return NextResponse.json({error:"New password must be at least 14 characters."},{status:400});
 const {error}=await getSupabase().rpc("admin_change_password",{p_session_token:admin.sessionToken,p_current_password:current,p_new_password:next});
 if(error)return NextResponse.json({error:error.message},{status:400});return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Password could not be changed."},{status:400});}
}
