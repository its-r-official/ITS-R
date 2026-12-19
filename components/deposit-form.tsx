"use client";

import { useState } from "react";

type Plan = { id: number; name: string; amount_pkr: number; cycle_days: number };
type Channel = { channel_name: string; provider: string; till_id: string; instructions: string; qr_asset_name: string };

export function DepositForm({ plans, channels }: { plans: Plan[]; channels: Channel[] }) {
  const [planId, setPlanId] = useState(String(plans[0]?.id ?? ""));
  const [method, setMethod] = useState("jazzcash");
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: Number(planId), method, reference: reference.trim() })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Deposit request could not be submitted.");
      setMessage(`Request ${result.request_id} submitted for manual review. No plan is activated until the payment is verified.`);
      setReference("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  if (!plans.length) return <p className="muted">There are currently no available plans.</p>;
  if (!channels.length) return <p className="muted">Payment instructions are currently unavailable. Please contact support before making a transfer.</p>;

  return <form className="form deposit-form" onSubmit={submit}>
    <label>Choose a plan
      <select required value={planId} onChange={event => setPlanId(event.target.value)}>
        {plans.map(plan => <option key={plan.id} value={plan.id}>{plan.name} — Rs. {Number(plan.amount_pkr).toLocaleString("en-PK")} · {plan.cycle_days} days</option>)}
      </select>
    </label>
    <label>Payment method
      <select value={method} onChange={event => setMethod(event.target.value)}>
        <option value="jazzcash">JazzCash</option>
        <option value="easypaisa">Easypaisa</option>
        <option value="bank">Bank transfer</option>
      </select>
    </label>
    <label>Transaction reference / ID
      <input required minLength={6} maxLength={100} value={reference} onChange={event => setReference(event.target.value)} placeholder="Enter the reference from your receipt" />
    </label>
    <p className="small-note">First review the payment channel and QR above. Submit only after you have made a transfer. Requests are checked manually; submission does not activate a plan.</p>
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p className="success-message" role="status">{message}</p>}
    <button className="button primary full" disabled={busy || !planId}>{busy ? "Submitting…" : "Submit deposit request"}</button>
  </form>;
}
