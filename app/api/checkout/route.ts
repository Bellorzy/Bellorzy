import { site } from "@/lib/site";
import { eq } from "drizzle-orm";
import { getProducts } from "@/lib/data";
import { getDb, schema } from "@/lib/db";
import type { OrderItem } from "@/lib/db/schema";
import { invalid, json, rateLimited } from "@/lib/http";
import { createRazorpayOrder, razorpayConfigured, simulatePayments } from "@/lib/razorpay";
import { getSiteUser } from "@/lib/user-auth";
import { checkoutSchema } from "@/lib/validation";

/** Creates an order from database prices (never the browser's), then a Razorpay order to pay it. */
export async function POST(req: Request) {
  if (rateLimited(req, "checkout", 10)) return json({ ok: false, error: "Too many attempts — please wait a few minutes." }, 429);
  if (!razorpayConfigured() && !simulatePayments())
    return json({ ok: false, error: `Online payments aren't switched on yet. Email ${site.email} to order.` }, 503);

  const parsed = checkoutSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;

  const catalogue = new Map((await getProducts()).map((p) => [p.id, p]));
  const items: OrderItem[] = [];
  for (const i of d.items) {
    const p = catalogue.get(i.productId);
    if (!p) return json({ ok: false, error: "Something in your cart is no longer sold. Remove it and try again." }, 400);
    if (p.sizes.length && (!i.size || !p.sizes.includes(i.size))) return json({ ok: false, error: `Pick a size for ${p.name}.` }, 400);
    if (p.colors.length && (!i.color || !p.colors.some((c) => c.name === i.color))) return json({ ok: false, error: `Pick a colour for ${p.name}.` }, 400);
    // Two sizes of one product come out of the same stock.
    const wanted = d.items.filter((x) => x.productId === p.id).reduce((n, x) => n + x.qty, 0);
    if (p.stock !== null && p.stock < wanted) return json({ ok: false, error: `Only ${p.stock} left of ${p.name}.` }, 400);
    items.push({ productId: p.id, name: p.name, size: i.size, color: i.color, qty: i.qty, pricePaise: p.pricePaise });
  }
  const amountPaise = items.reduce((n, i) => n + i.qty * i.pricePaise, 0);
  if (amountPaise < 100) return json({ ok: false, error: "Order total is too small." }, 400);

  const user = await getSiteUser();
  const db = await getDb();
  const [order] = await db.insert(schema.orders).values({
    userId: user?.id ?? null, name: d.name, email: d.email, phone: d.phone,
    address: { line1: d.line1, line2: d.line2, city: d.city, state: d.state, pincode: d.pincode },
    items, amountPaise,
  }).returning({ id: schema.orders.id, number: schema.orders.number });

  if (simulatePayments()) return json({ ok: true, simulate: true, orderId: order.id, number: order.number, amountPaise });

  try {
    const rzp = await createRazorpayOrder(amountPaise, `BZ-${order.number}`, { order_id: order.id });
    await db.update(schema.orders).set({ razorpayOrderId: rzp.id }).where(eq(schema.orders.id, order.id));
    return json({ ok: true, orderId: order.id, number: order.number, amountPaise, razorpayOrderId: rzp.id, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    console.error("[checkout]", err);
    await db.update(schema.orders).set({ status: "failed" }).where(eq(schema.orders.id, order.id));
    return json({ ok: false, error: "The payment service didn't respond. Try again in a minute." }, 503);
  }
}
