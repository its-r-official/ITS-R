import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data } = await getSupabase()
    .from("investment_plans")
    .select("id,name,amount_pkr,cycle_days")
    .eq("status", "active")
    .order("amount_pkr", { ascending: true });
  const plans = data ?? [];

  return <main>
    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="dot" /> MEMBER PLATFORM · PAKISTAN</div>
        <h1>Build your next step with <em>clarity.</em></h1>
        <p className="lead">A simple member portal to explore available plans, review account activity and follow platform announcements.</p>
        <div className="actions"><Link className="button primary" href="/register">Create free account</Link><Link className="button secondary" href="/login">Member sign in</Link></div>
        <p className="micro">Free registration · Username-based account · Mobile-friendly</p>
      </div>
      <div className="hero-panel">
        <div className="panel-top"><span>ELIGIBLE BASIS</span><span className="live-dot">● MEMBER PORTAL</span></div>
        <div className="panel-orbit"><div className="orbit-inner">EB</div></div>
        <div className="panel-caption"><b>Member dashboard</b><span>Plans · Requests · Account history</span></div>
      </div>
    </section>
    <section className="trust-strip"><div><b>01</b><span>Free registration</span></div><div><b>02</b><span>Simple member access</span></div><div><b>03</b><span>Manual payment review</span></div></section>
    <section className="section wrap" id="plans">
      <div className="section-head"><div><div className="eyebrow">AVAILABLE PLANS</div><h2>Explore the plans</h2></div><p>Plan details are loaded directly from the current available plans in our database.</p></div>
      {plans.length ? <div className="plan-grid">{plans.map((plan, index) => <article className="plan-card" key={plan.id}><div className="plan-index">{String(index + 1).padStart(2, "0")}</div><span className="plan-tag">{plan.cycle_days}-day cycle</span><h3>{plan.name}</h3><div className="plan-price">Rs. {Number(plan.amount_pkr).toLocaleString("en-PK")}</div><div className="plan-meta">{plan.cycle_days}-day plan cycle</div><div className="plan-line" /><p>Requests are subject to payment verification and account review.</p><Link href="/register" className="text-link">Create account <span>↗</span></Link></article>)}</div> : <p className="muted">No active plans are currently available.</p>}
    </section>
    <section className="notice wrap"><div className="notice-icon">i</div><div><b>Important financial notice</b><p>Returns are not guaranteed. Plan information is not a promise of profit or a fixed return. A submitted deposit request remains pending until manually verified. Any financial product requires appropriate legal, regulatory, operational and payment checks before launch.</p></div></section>
  </main>;
}
