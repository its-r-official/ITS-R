import { redirect } from "next/navigation";
import { getMember } from "@/lib/session";
import { getSupabase } from "@/lib/supabase";
import { LogoutButton } from "@/components/logout-button";
import { DepositForm } from "@/components/deposit-form";

export const dynamic = "force-dynamic";

type Activity = { type: string; amount: number | string; status: string; date: string };
export default async function Dashboard() {
  const member = await getMember();
  if (!member) redirect("/login");

  const supabase = getSupabase();
  const [{ data: summaryData }, { data: channelData }, { data: planData }] = await Promise.all([
    supabase.rpc("get_my_investment_summary", { p_session_token: member.sessionToken }),
    supabase.rpc("get_payment_channels", { p_session_token: member.sessionToken }),
    supabase.from("investment_plans").select("id,name,amount_pkr,cycle_days").eq("status", "active").order("amount_pkr")
  ]);

  const summary = summaryData || { investments: [], deposits: [], withdrawals: [], profits: [] };
  const channels = Array.isArray(channelData) ? channelData : [];
  const plans = planData || [];
  const total = (summary.investments || []).reduce((sum: number, item: { principal_pkr?: number }) => sum + Number(item.principal_pkr || 0), 0);
  const activity: Activity[] = [
    ...(summary.investments || []).map((item: any) => ({ type: "Investment", amount: item.principal_pkr, status: item.status, date: item.created_at })),
    ...(summary.deposits || []).map((item: any) => ({ type: "Deposit request", amount: item.amount_pkr, status: item.status, date: item.created_at })),
    ...(summary.withdrawals || []).map((item: any) => ({ type: "Withdrawal request", amount: item.amount_pkr, status: item.status, date: item.created_at }))
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return <main className="dashboard wrap">
    <div className="dash-head"><div><div className="eyebrow">MEMBER DASHBOARD</div><h1>Assalam-o-Alaikum, {member.display_name}</h1><p className="muted">Your account overview and activity.</p></div><LogoutButton /></div>
    <div className="stats-grid">
      <div className="stat-card"><span>Account status</span><b className="status-demo">Member account</b><small>Payment requests receive manual review</small></div>
      <div className="stat-card"><span>Investment records</span><b>{summary.investments?.length || 0}</b><small>Account records</small></div>
      <div className="stat-card"><span>Recorded principal</span><b>Rs. {total.toLocaleString("en-PK")}</b><small>Recorded account amount</small></div>
    </div>
    <div className="dash-grid">
      <section className="dash-card"><div className="eyebrow">ACCOUNT</div><h2>Quick actions</h2><div className="quick-links"><a href="#payments">Payment information <span>↓</span></a><a href="#deposit">Submit deposit request <span>↓</span></a><a href="#activity">Account activity <span>↓</span></a></div></section>
      <section className="dash-card"><div className="eyebrow">YOUR PROFILE</div><h2>{member.display_name}</h2><p className="muted">Username: @{member.username}</p><p className="small-note">Your member profile is managed using your username and member session.</p></section>
    </div>
    <section className="dash-card" id="payments">
      <div className="eyebrow">PAYMENT INFORMATION</div><h2>Available payment channel</h2>
      {channels.length ? channels.map((channel: any, index: number) => <div className="payment-layout" key={index}>
        <img src="/images/payment-qr.svg" alt="Payment QR code" className="qr" />
        <div><p><b>{channel.channel_name} · {channel.provider}</b></p><p className="till">Till ID: <strong>{channel.till_id}</strong></p><p>{channel.instructions}</p><p className="small-note">Keep your transaction receipt and enter its reference below. Payment is subject to manual verification.</p></div>
      </div>) : <p className="muted">Payment instructions are currently unavailable. Please contact support before making a transfer.</p>}
    </section>
    <section className="dash-card" id="deposit"><div className="eyebrow">DEPOSIT REQUEST</div><h2>Submit a deposit request</h2><p className="muted">Choose an available plan and enter the transaction reference from your receipt.</p><DepositForm plans={plans} channels={channels} /></section>
    <section className="dash-card" id="activity"><div className="eyebrow">ACTIVITY</div><h2>Recent account activity</h2>{activity.length ? <div className="activity-list">{activity.map((item, index) => <div className="activity-row" key={index}><span>{item.type}</span><b>Rs. {Number(item.amount).toLocaleString("en-PK")}</b><small>{item.status} · {new Date(item.date).toLocaleDateString("en-PK")}</small></div>)}</div> : <p className="muted">No account activity has been recorded yet.</p>}</section>
    <div className="notice"><div className="notice-icon">i</div><div><b>Important financial notice</b><p>Returns are not guaranteed. A deposit request is not an investment activation. Every submitted request must be checked and verified before any account status changes.</p></div></div>
  </main>;
}
