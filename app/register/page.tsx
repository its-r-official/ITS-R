"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name,setName]=useState(""); const [username,setUsername]=useState(""); const [password,setPassword]=useState("");
  const [recovery,setRecovery]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");
    try { const res=await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({displayName:name,username,password})}); const data=await res.json();
      if(!res.ok) throw new Error(data.error||"Registration failed"); setRecovery(data.recovery_code); 
    } catch(err){setError(err instanceof Error?err.message:"Something went wrong");} finally{setBusy(false);}
  }
  return <main className="auth-wrap"><section className="auth-card"><div className="eyebrow">NEW MEMBER</div><h1>Create your account</h1><p className="muted">Free registration. Email address and phone number are not required.</p>
    {recovery ? <div className="success-panel"><h3>Account created</h3><p>Your one-time recovery code is shown below. Save it privately. It cannot be displayed again.</p><code className="recovery">{recovery}</code><button className="button primary full" onClick={()=>router.push("/dashboard")}>Continue to dashboard</button></div> :
    <form onSubmit={submit} className="form"><label>Full name<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Your display name"/></label><label>Username<input required minLength={4} maxLength={24} pattern="[A-Za-z0-9_]+" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Choose a username"/></label><label>Password<input required type="password" minLength={10} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 10 characters"/></label>
    {error&&<p className="error">{error}</p>}<button disabled={busy} className="button primary full">{busy?"Creating account…":"Create free account"}</button></form>}
    <p className="auth-foot">Already registered? <Link href="/login">Sign in</Link></p></section></main>;
}
