"use client";

import { useState, type FormEvent } from "react";
import { rupees, useCart } from "./Cart";

declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, f: (r: unknown) => void) => void } } }

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

function F({ n, l, fields, ...rest }: { n: string; l: string; fields: Record<string, string> } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`x-fld${fields[n] ? " x-bad" : ""}`}><span>{l}</span><input name={n} {...rest} />{fields[n] && <small className="x-err">{fields[n]}</small>}</label>
  );
}

export function Checkout({ user }: { user: { name: string; email: string } | null }) {
  const cart = useCart();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const total = cart.items.reduce((n, i) => n + i.qty * i.pricePaise, 0);

  async function verify(body: Record<string, unknown>) {
    const r = await fetch("/api/checkout/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(out.error ?? "Payment couldn't be verified."); setBusy(false); return; }
    cart.clear();
    location.href = `/merch/order/${body.orderId}`;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (busy) return;
    setBusy(true); setErr(null); setFields({});
    const res = await fetch("/api/checkout", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...f, items: cart.items.map((i) => ({ productId: i.id, size: i.size ?? undefined, color: i.color ?? undefined, qty: i.qty })) }),
    }).catch(() => null);
    const out = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) { setErr(out.error ?? "You seem to be offline."); setFields(out.fields ?? {}); setBusy(false); return; }

    if (out.simulate) {
      if (!confirm(`Test mode: Razorpay keys aren't set, so no real payment happens.\nSimulate paying ${rupees(out.amountPaise)} for order #${out.number}?`)) { setBusy(false); return; }
      return verify({ orderId: out.orderId, simulate: true });
    }
    if (!(await loadRazorpay()) || !window.Razorpay) { setErr("Couldn't load the payment window. Check your connection."); setBusy(false); return; }
    const rzp = new window.Razorpay({
      key: out.keyId, order_id: out.razorpayOrderId, amount: out.amountPaise, currency: "INR",
      name: "Bellorzy", description: `Merch order #${out.number}`,
      prefill: { name: f.name, email: f.email, contact: f.phone },
      theme: { color: "#2b55ff" },
      handler: (r: Record<string, string>) => verify({ orderId: out.orderId, ...r }),
      modal: { ondismiss: () => setBusy(false) },
    });
    rzp.on("payment.failed", () => { setErr("The payment didn't go through. You weren't charged — try again."); setBusy(false); });
    rzp.open();
  }

  if (cart.items.length === 0)
    return <div className="x-empty"><p><b>Your cart is empty.</b></p><a href="/merch" className="x-btn">Browse merch</a></div>;

  return (
    <div className="x-host" style={{ gridTemplateColumns: "minmax(0,1.3fr) minmax(0,1fr)" }}>
      <form className="x-form" onSubmit={onSubmit} noValidate>
        <h3>Shipping details</h3>
        <div className="x-row2"><F fields={fields} n="name" l="Full name" autoComplete="name" defaultValue={user?.name} required /><F fields={fields} n="phone" l="Phone" type="tel" autoComplete="tel" required /></div>
        <F fields={fields} n="email" l="Email" type="email" autoComplete="email" defaultValue={user?.email} required />
        <F fields={fields} n="line1" l="Address" autoComplete="address-line1" required />
        <F fields={fields} n="line2" l="Apartment, landmark (optional)" autoComplete="address-line2" />
        <div className="x-row2"><F fields={fields} n="city" l="City" autoComplete="address-level2" required /><F fields={fields} n="state" l="State" autoComplete="address-level1" required /></div>
        <F fields={fields} n="pincode" l="PIN code" inputMode="numeric" maxLength={6} autoComplete="postal-code" required />
        {err && <p className="x-form-msg x-err" role="alert">{err}</p>}
        <div><button className="x-btn x-red" disabled={busy}>{busy ? "Working…" : `Pay ${rupees(total)}`}</button></div>
      </form>
      <aside className="x-form" style={{ alignSelf: "start" }}>
        <h3>Order summary</h3>
        <div>
          {cart.items.map((i) => (
            <div className="x-line-item" key={i.key}>
              {i.image ? <img src={i.image} alt="" /> : <span />}
              <div><b>{i.name}</b><small>{[i.size, i.color, `× ${i.qty}`].filter(Boolean).join(" · ")}</small></div>
              <span className="x-price">{rupees(i.qty * i.pricePaise)}</span>
            </div>
          ))}
        </div>
        <div className="x-total"><span>Total</span><span>{rupees(total)}</span></div>
        <small className="x-muted">Shipping included. Prices are re-checked on our side before payment.</small>
      </aside>
    </div>
  );
}
