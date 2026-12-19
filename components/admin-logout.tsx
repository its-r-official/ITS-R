"use client";
import {useRouter} from "next/navigation";
export function AdminLogout(){const router=useRouter();async function out(){await fetch("/api/admin/logout",{method:"POST"});router.replace("/admin/login");router.refresh();}return <button className="button secondary" onClick={out}>Sign out</button>;}
