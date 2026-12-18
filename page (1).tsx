import Link from "next/link";

const plans = [
  { name: "Starter", amount: "Rs. 500", tag: "Entry" },
  { name: "Basic", amount: "Rs. 1,000", tag: "Basic" },
  { name: "Growth", amount: "Rs. 5,000", tag: "Growth" },
  { name: "Premium", amount: "Rs. 10,000", tag: "Premium" }
];

export default function Home() {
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
        <div className="panel-top"><span>ELIGIBLE BASIS</span><span className="live-dot">● DEMO</span></div>
        <div className="panel-orbit"><div className="orbit-inner">EB</div></div>
        <div className="panel-caption"><b>Member dashboard</b><span>Plans · Requests · Account history</span></div>
      </div>
    </section>
    <section className="trust-strip"><div><b>01</b><span>Free registration</span></div><div><b>02</b><span>Simple member access</span></div><div><b>03</b><span>Manual review workflow</span></div></section>
    <section className="section wrap" id="plans">
      <div className="section-head"><div><div className="eyebrow">PLAN OVERVIEW</div><h2>Explore the plans</h2></div><p>Plan information is displayed for reference only. No deposits or investments are currently accepted.</p></div>
      <div className="plan-grid">{plans.map((p, i) => <article className="plan-card" key={p.name}><div className="plan-index">0{i+1}</div><span className="plan-tag">{p.tag}</span><h3>{p.name}</h3><div className="plan-price">{p.amount}</div><div className="plan-meta">7-day reference cycle</div><div className="plan-line" /><p>Illustrative plan details. Activation is disabled in this demo version.</p><Link href="/register" className="text-link">Create account <span>↗</span></Link></article>)}</div>
    </section>
    <section className="notice wrap"><div className="notice-icon">i</div><div><b>Important financial notice</b><p>This website is a demonstration and does not accept money, provide guaranteed returns, or activate investments. The 15% figure in the database represents a proposed share of actual net business profit only; it is not a promised or fixed return. Any real financial product requires legal, regulatory, operational and payment verification before launch.</p></div></section>
  </main>;
}
