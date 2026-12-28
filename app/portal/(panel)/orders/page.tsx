import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listOrders } from "@/lib/data";
import { ORDER_STATUSES } from "@/lib/statuses";
import { setOrderStatus } from "../../actions";
import { full, when } from "../when";

export const metadata = { title: "Orders" };
const rs = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireUser();
  const { status } = await searchParams;
  const all = await listOrders();
  const rows = status ? all.filter((o) => o.status === status) : all;
  const revenue = all.filter((o) => ["paid", "shipped", "delivered"].includes(o.status)).reduce((n, o) => n + o.amountPaise, 0);
  return (
    <>
      <header className="adm-head"><div><h1>Orders</h1><p className="adm-mute">Paid merch orders. Mark them shipped when they leave, delivered when they arrive.</p></div><p><b>{rs(revenue)}</b> <span className="adm-mute">collected</span></p></header>
      <nav className="adm-tabs">
        <Link href="/portal/orders" className={!status ? "on" : ""}>All {all.length}</Link>
        {[...ORDER_STATUSES, "failed"].map((s) => <Link key={s} href={`/portal/orders?status=${s}`} className={status === s ? "on" : ""}>{s} {all.filter((o) => o.status === s).length}</Link>)}
      </nav>
      <div className="adm-list">
        {rows.length === 0 && <p className="adm-panel adm-mute">No orders here.</p>}
        {rows.map((o) => (
          <article className={`adm-item${o.status === "delivered" || o.status === "cancelled" ? " done" : ""}`} key={o.id}>
            <div className="adm-item-top">
              <div><h3>#{o.number} · {rs(o.amountPaise)}</h3><span className="adm-mute">{o.name} · <a className="adm-link" href={`mailto:${o.email}`}>{o.email}</a> · {o.phone}</span></div>
              {o.status !== "failed" && (
                <form action={setOrderStatus} className="adm-status"><input type="hidden" name="id" value={o.id} />
                  {ORDER_STATUSES.map((s) => <button key={s} name="status" value={s} className={o.status === s ? `on s-${s}` : ""}>{s}</button>)}
                </form>
              )}
            </div>
            <p className="adm-chips">{o.items.map((i, k) => <span key={k}>{i.qty} × {i.name}{i.size ? ` · ${i.size}` : ""}{i.color ? ` · ${i.color}` : ""}</span>)}</p>
            <p className="adm-small">Ship to: {[o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.pincode].filter(Boolean).join(", ")}</p>
            <time className="adm-mute adm-small" title={full(o.paidAt ?? o.createdAt)}>{o.paidAt ? `Paid ${when(o.paidAt)}` : `Created ${when(o.createdAt)}`}{o.razorpayPaymentId && ` · ${o.razorpayPaymentId}`}</time>
          </article>
        ))}
      </div>
    </>
  );
}
