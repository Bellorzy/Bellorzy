import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { json } from "@/lib/http";
import { markPaid } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/razorpay";

/** Razorpay → us. Catches payments where the buyer closed the tab before the browser callback. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) return json({ ok: false }, 401);
  const evt = JSON.parse(raw) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string } } } };
  const pay = evt.payload?.payment?.entity;
  if ((evt.event === "payment.captured" || evt.event === "order.paid") && pay?.order_id) {
    const db = await getDb();
    const [o] = await db.select({ id: schema.orders.id }).from(schema.orders).where(eq(schema.orders.razorpayOrderId, pay.order_id)).limit(1);
    if (o) await markPaid(o.id, pay.id);
  }
  return json({ ok: true });
}
