import Page from "@/components/Page";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getDb, schema } from "@/lib/db";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

const rs = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, id)).limit(1);
  if (!o) notFound();
  const paid = o.status !== "created" && o.status !== "failed";
  return (
    <Page>
    <section className="x-narrow x-wide">
      <div>
        <h1>{paid ? "Thank you!" : "Order pending"}</h1>
        <p className="lead">Order <b>#{o.number}</b>, {rs(o.amountPaise)}. {paid ? "Save this page's link to check your order later. We'll email you when it ships." : "If you paid and this hasn't updated, give it a minute and refresh."}</p>
        <div className="x-sub-list" style={{ marginTop: 32 }}>
          <ul>
            {o.items.map((i, k) => <li key={k}><span>{i.qty} × {i.name}{i.size ? `, ${i.size}` : ""}{i.color ? `, ${i.color}` : ""}</span><span className="x-price">{rs(i.qty * i.pricePaise)}</span></li>)}
            <li><span>Status</span><span className={`x-status x-${o.status}`}>{o.status}</span></li>
          </ul>
        </div>
        <div className="x-btn-row" style={{ marginTop: 32 }}><a href="/merch" className="x-btn">Back to merch</a><a href="/" className="x-btn x-ghost">Home</a></div>
      </div>
    </section>
    </Page>
  );
}
