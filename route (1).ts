import { NextResponse } from "next/server";
import { getMember } from "@/lib/session";
export async function GET(){const member=await getMember();return NextResponse.json({member:member?{username:member.username,display_name:member.display_name}:null});}
