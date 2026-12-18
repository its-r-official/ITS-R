"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
export default function LoginPage(){
  const [username,setUsername]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const res=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Sign in failed");router.push("/dashboard");router.refresh();}catch(err){setError(err instanceof Error?err.message:"Something went wrong");}finally{setBusy(false);}}
  return <main className="auth-wrap"><section className="auth-card"><div className="eyebrow">MEMBER ACCESS</div><h1>Welcome back</h1><p className="muted">Sign in with your username and password.</p><form className="form" onSubmit={submit}><label>Username<input required autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)}/></label><label>Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<p className="error">{error}</p>}<button className="button primary full" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form><p className="auth-foot">New here? <Link href="/register">Create a free account</Link></p></section></main>;
}
