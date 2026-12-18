import { cookies } from "next/headers";
import { getSupabase } from "@/lib/supabase";

export async function getMember() {
  const jar = await cookies();
  const token = jar.get("eb_session")?.value;
  if (!token) return null;
  const { data, error } = await getSupabase().rpc("validate_member_session", {
    p_session_token: token
  });
  if (error || !data) return null;
  return { ...data, sessionToken: token } as {
    member_id: string; username: string; display_name: string; sessionToken: string
  };
}
