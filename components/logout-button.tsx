"use client";
import { useRouter } from "next/navigation";
export function LogoutButton(){const router=useRouter();async function out(){await fetch("/api/auth/logout",{method:"POST"});router.push("/");router.refresh();}return <button className="button secondary" onClick={out}>Sign out</button>;}
