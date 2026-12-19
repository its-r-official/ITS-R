import { cookies } from "next/headers";
import { getSupabase } from "@/lib/supabase";
export async function getAdmin() {
 const jar=await cookies(); const token=jar.get("eb_admin_session")?.value;
 if(!token) return null;
 const {data,error}=await getSupabase().rpc("validate_admin_session",{p_session_token:token});
 if(error||!data) return null;
 return {username:data.username,sessionToken:token} as {username:string;sessionToken:string};
}
