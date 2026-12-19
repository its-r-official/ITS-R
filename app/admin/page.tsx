import {redirect} from "next/navigation";
import {getAdmin} from "@/lib/admin-session";
import {getSupabase} from "@/lib/supabase";
import {AdminActions} from "@/components/admin-actions";
import {AdminLogout} from "@/components/admin-logout";
import {AdminPasswordChange} from "@/components/admin-password-change";
export const dynamic="force-dynamic";
type Deposit={id:string;username:string;display_name:string;amount_pkr:number|string;payment_method:string;reference_text:string|null;status:string;created_at:string};
type Member={id:string;username:string;display_name:string;is_active:boolean;created_at:string};
export default async function AdminPage(){
 const admin=await getAdmin();if(!admin)redirect("/admin/login");
 const {data,error}=await getSupabase().rpc("admin_get_dashboard",{p_session_token:admin.sessionToken});
 if(error||!data) return <main className="dashboard wrap"><h1>Admin dashboard unavailable</h1><p className="muted">Please sign in again or contact technical support.</p><AdminLogout/></main>;
 const deposits=(data.deposits??[]) as Deposit[],members=(data.members??[]) as Member[];
 return <main className="dashboard wrap admin-dashboard"><div className="dash-head"><div><div className="eyebrow">PRIVATE CONTROL CENTER</div><h1>Assalam-o-Alaikum, {admin.username}</h1><p className="muted">Member records and manual JazzCash deposit review.</p></div><AdminLogout/></div>
 <div className="stats-grid"><div className="stat-card"><span>Total members</span><b>{data.total_members??0}</b><small>Registered accounts</small></div><div className="stat-card"><span>Pending deposits</span><b>{data.pending_deposits??0}</b><small>Awaiting manual review</small></div><div className="stat-card"><span>Loaded member records</span><b>{members.length}</b><small>Latest 100 accounts</small></div></div>
 <section className="dash-card"><div className="eyebrow">DEPOSIT REVIEW</div><h2>Deposit requests</h2><p className="small-note">Verify a transaction only after checking the JazzCash Business account independently. This panel does not send or receive payments.</p>
 {deposits.length? <div className="admin-table">{deposits.map(d=><article className="admin-record" key={d.id}><div><b>{d.display_name}</b><small>@{d.username} · {new Date(d.created_at).toLocaleString("en-PK")}</small></div><strong>Rs. {Number(d.amount_pkr).toLocaleString("en-PK")}</strong><div><small>Method: {d.payment_method} · Ref: {d.reference_text||"Not provided"}</small><span className="admin-status">{d.status}</span></div>{d.status==="pending_review"?<AdminActions depositId={d.id}/>:null}</article>)}</div>:<p className="muted">No deposit requests yet.</p>}</section>
 <section className="dash-card"><div className="eyebrow">MEMBER DIRECTORY</div><h2>Registered members</h2>{members.length?<div className="admin-table">{members.map(m=><div className="admin-member" key={m.id}><div><b>{m.display_name}</b><small>@{m.username} · {new Date(m.created_at).toLocaleDateString("en-PK")}</small></div><span>{m.is_active?"Active":"Disabled"}</span></div>)}</div>:<p className="muted">No members registered.</p>}</section>
 <AdminPasswordChange/>
 <div className="notice"><div className="notice-icon">!</div><div><b>Manual verification only</b><p>Do not approve a deposit based only on a screenshot or member-provided reference. Confirm the actual received transaction in JazzCash Business first. Returns are not guaranteed.</p></div></div>
 </main>;
}
