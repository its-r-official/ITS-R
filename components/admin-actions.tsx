"use client";
import {useState} from "react";
export function AdminActions({depositId,onDone}:{depositId:string;onDone:()=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function act(action:"verify"|"reject"){if(action==="reject"&&!window.confirm("Reject this deposit request?"))return;if(action==="verify"&&!window.confirm("Confirm you have independently checked the JazzCash transaction in your business account?"))return;setBusy(true);setError("");try{const r=await fetch("/api/admin/deposits",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({depositId,action})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Action failed");onDone();}catch(e){setError(e instanceof Error?e.message:"Action failed");}finally{setBusy(false);}}
 return <div className="admin-actions"><button className="button primary" disabled={busy} onClick={()=>act("verify")}>{busy?"Working…":"Verify"}</button><button className="button secondary" disabled={busy} onClick={()=>act("reject")}>Reject</button>{error&&<small className="error">{error}</small>}</div>;
}
