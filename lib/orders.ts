import { and, eq, sql } from "drizzle-orm";
import { logActivity } from "./activity";
import { getDb, schema } from "./db";
import { notifyTeam } from "./email";

const rs = (p: number) => `₹${(p / 100).toLocaleString("en-IN")}`;

/** Marks an order paid exactly once (the browser callback and the webhook can both arrive). */
export async function markPaid(orderId: string, paymentId: string) {
  const db = await getDb();
  const [o] = await db
    .update(schema.orders)
    .set({ status: "paid", razorpayPaymentId: paymentId, paidAt: new Date() })
    .where(and(eq(schema.orders.id, orderId), eq(schema.orders.status, "created")))
    .returning();
  if (!o) return false;
  for (const i of o.items)
    await db.update(schema.products).set({ stock: sql`greatest(${schema.products.stock} - ${i.qty}, 0)` }).where(and(eq(schema.products.id, i.productId), sql`${schema.products.stock} is not null`));
  await logActivity("order.paid", `Order #${o.number} paid — ${rs(o.amountPaise)} by ${o.name}`, { refId: o.id });
  await notifyTeam(`New merch order #${o.number} (${rs(o.amountPaise)})`, [
    ["Customer", `${o.name} · ${o.email} · ${o.phone}`],
    ["Items", o.items.map((i) => `${i.qty} × ${i.name}${i.size ? ` (${i.size})` : ""}${i.color ? ` ${i.color}` : ""}`).join(", ")],
    ["Ship to", [o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.pincode].filter(Boolean).join(", ")],
  ], o.email);
  return true;
}
