"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
export default function AdminLoginPage(){
 const [username,setUsername]=useState("seengar_admin"),[password,setPassword]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false); const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username,password})});const d=await r.json();if(!r.ok)throw new Error(d.error);router.replace("/admin");router.refresh();}catch(x){setError(x instanceof Error?x.message:"Sign in failed");}finally{setBusy(false);}}
 return <main className="auth-wrap"><section className="auth-card"><div className="eyebrow">PRIVATE ADMIN ACCESS</div><h1>Admin sign in</h1><p className="muted">This area is restricted to the authorised account owner.</p><form className="form" onSubmit={submit}><label>Username<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/></label>{error&&<p className="error">{error}</p>}<button className="button primary full" disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button></form><p className="auth-foot"><Link href="/">Return to website</Link></p></section></main>;
}
