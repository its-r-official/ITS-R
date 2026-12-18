import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getMember } from "@/lib/session";
import { getSupabase } from "@/lib/supabase";
import { LogoutButton } from "@/components/logout-button";

export const dynamic = "force-dynamic";
export default async function Dashboard(){
  const member=await getMember(); if(!member) redirect("/login");
  const {data}=await getSupabase().rpc("get_my_investment_summary",{p_session_token:member.sessionToken});
  const summary=data||{investments:[],deposits:[],withdrawals:[],profits:[]};
  const total=summary.investments?.reduce((s:number,x:any)=>s+Number(x.principal_pkr||0),0)||0;
  return <main className="dashboard wrap"><div className="dash-head"><div><div className="eyebrow">MEMBER DASHBOARD</div><h1>Assalam-o-Alaikum, {member.display_name}</h1><p className="muted">Your account overview and activity.</p></div><LogoutButton/></div>
    <div className="stats-grid"><div className="stat-card"><span>Account status</span><b className="status-demo">DEMO MODE</b><small>Financial actions disabled</small></div><div className="stat-card"><span>Investment records</span><b>{summary.investments?.length||0}</b><small>Demo records only</small></div><div className="stat-card"><span>Recorded principal</span><b>Rs. {total.toLocaleString("en-PK")}</b><small>No funds received</small></div></div>
    <div className="dash-grid"><section className="dash-card"><div className="card-heading"><div><div className="eyebrow">ACCOUNT</div><h2>Quick actions</h2></div></div><div className="quick-links"><Link href="/#plans">Explore plans <span>↗</span></Link><Link href="/dashboard#payments">Deposit information <span>↗</span></Link><Link href="/dashboard#activity">Account activity <span>↗</span></Link></div></section>
    <section className="dash-card"><div className="eyebrow">YOUR PROFILE</div><h2>{member.display_name}</h2><p className="muted">Username: @{member.username}</p><p className="small-note">No email address or phone number is stored in this member profile.</p></section></div>
    <section className="dash-card" id="payments"><div className="eyebrow">PAYMENT INFORMATION</div><h2>Manual payment channel</h2><div className="payment-layout"><img src="/images/payment-qr.jpg" alt="Seengar Shop JazzCash and Raast QR code" className="qr"/><div><p><b>Seengar Shop · JazzCash Business / Raast</b></p><p className="till">Till ID: <strong>981627076</strong></p><p className="warning-text">This channel is saved for configuration reference only. The website is not accepting payments. Do not transfer money based on this demo page.</p><p className="small-note">If a live payment system is later approved, payment verification and legal checks must be completed first.</p></div></div></section>
    <section className="dash-card" id="activity"><div className="eyebrow">ACTIVITY</div><h2>Recent records</h2>{(summary.investments?.length||summary.deposits?.length||summary.withdrawals?.length)?<div className="activity-list">{[...(summary.investments||[]).map((x:any)=>({type:"Investment",amount:x.principal_pkr,status:x.status,date:x.created_at})),...(summary.deposits||[]).map((x:any)=>({type:"Deposit request",amount:x.amount_pkr,status:x.status,date:x.created_at})),...(summary.withdrawals||[]).map((x:any)=>({type:"Withdrawal request",amount:x.amount_pkr,status:x.status,date:x.created_at}))].map((x:any,i:number)=><div className="activity-row" key={i}><span>{x.type}</span><b>Rs. {Number(x.amount).toLocaleString("en-PK")}</b><small>{x.status} · {new Date(x.date).toLocaleDateString("en-PK")}</small></div>)}</div>:<p className="muted">No account activity yet.</p>}</section>
    <div className="notice"><div className="notice-icon">!</div><div><b>Demo-only financial features</b><p>Deposit submission, investment activation, profit distribution and withdrawal processing are not enabled. No financial transaction can be completed through this portal.</p></div></div>
  </main>;
}
