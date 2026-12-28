import Page from "@/components/Page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/lib/site";
import { getProduct, getProducts } from "@/lib/data";
import { AddToCart } from "@/components/site/Shop";

const rs = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).id);
  return p ? { title: p.name, description: p.description } : {};
}

// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getProducts()).map((x) => ({ id: x.id }));
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  return (
    <Page>
    <section className="wrap x-pdp-wrap">
      <div className="x-pdp">
        <div className="x-prod-img">{p.images[0] && <img src={p.images[0]} alt={p.name} />}</div>
        <div>
          <a href="/merch" className="x-link">All merch</a>
          <h1>{p.name}</h1>
          <p className="x-price">{rs(p.pricePaise)}</p>
          <p className="x-muted" style={{ marginTop: 18, maxWidth: "48ch" }}>{p.description}</p>
          <AddToCart p={p} />
          <hr className="x-rule x-soft" style={{ margin: "34px 0 18px" }} />
          <ul className="x-muted" style={{ fontSize: 14.5, paddingLeft: 18, margin: 0, display: "grid", gap: 6 }}>
            <li>Free shipping across India, usually dispatched within 7 days</li>
            <li>Secure payment by Razorpay: UPI, cards, netbanking</li>
            <li>Questions? {site.email}</li>
          </ul>
        </div>
      </div>
    </section>
    </Page>
  );
}
