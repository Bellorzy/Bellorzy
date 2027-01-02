import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { json } from "@/lib/http";
import { markPaid } from "@/lib/orders";
import { simulatePayments, verifyPaymentSignature } from "@/lib/razorpay";

/** Called by the browser after Razorpay Checkout succeeds. The signature proves Razorpay sent it. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, string>;
  if (!/^[0-9a-f-]{36}$/i.test(String(b.orderId ?? ""))) return json({ ok: false, error: "Order not found." }, 404);
  const db = await getDb();
  const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, String(b.orderId ?? ""))).limit(1);
  if (!o) return json({ ok: false, error: "Order not found." }, 404);

  if (b.simulate) {
    if (!simulatePayments()) return json({ ok: false, error: "Not allowed." }, 403);
    await markPaid(o.id, `sim_${Date.now()}`);
    return json({ ok: true, number: o.number });
  }
  const ok = o.razorpayOrderId === b.razorpay_order_id && verifyPaymentSignature(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature);
  if (!ok) return json({ ok: false, error: "We couldn't verify that payment. If money left your account, email us with your order number." }, 400);
  await markPaid(o.id, b.razorpay_payment_id);
  return json({ ok: true, number: o.number });
}
