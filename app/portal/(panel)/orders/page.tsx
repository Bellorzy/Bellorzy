import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/data";
import { ORDER_STATUSES } from "@/lib/statuses";
import { setOrderStatus } from "../../actions";
import { Status } from "../controls";
import { Empty, Entry, Head, Mail, Tabs } from "../ui";

export const metadata = { title: "Orders" };
const rs = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");
const LABELS: Record<string, string> = { paid: "To ship", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", failed: "Failed" };

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin(); // orders hold customers' addresses and phone numbers
  const { status } = await searchParams;
  const all = await listOrders();
  const rows = status ? all.filter((o) => o.status === status) : all;
  const revenue = all.filter((o) => ["paid", "shipped", "delivered"].includes(o.status)).reduce((n, o) => n + o.amountPaise, 0);
  return (
    <>
      <Head title="Orders" side={<p className="adm-sum"><b>{rs(revenue)}</b>collected so far</p>}>Mark an order shipped when it leaves, and delivered when it arrives.</Head>
      <Tabs items={[{ href: "/portal/orders", label: "All", n: all.length, on: !status }, ...[...ORDER_STATUSES, "failed"].map((s) => ({ href: `/portal/orders?status=${s}`, label: LABELS[s], n: all.filter((o) => o.status === s).length, on: status === s }))]} />
      {rows.length === 0 && <Empty title={status ? "No orders at this step" : "No orders yet"}>Paid orders from the shop show up here.</Empty>}
      {rows.map((o) => (
        <Entry key={o.id} title={`Order ${o.number}`} faded={o.status === "delivered" || o.status === "cancelled"} at={o.paidAt ?? o.createdAt} verb={o.paidAt ? "Paid" : "Started"}
          who={<><p>{o.name}</p><p><Mail to={o.email} /></p><p>{o.phone}</p></>}
          actions={o.status === "failed" ? <p className="adm-mute">The payment failed.</p> : <Status action={setOrderStatus} id={o.id} options={ORDER_STATUSES} value={o.status} labels={LABELS} />}>
          <p className="adm-lead">{rs(o.amountPaise)}</p>
          <ul className="adm-lines">{o.items.map((i, k) => <li key={k}><b>{i.qty}</b> {[i.name, i.size, i.color].filter(Boolean).join(", ")}</li>)}</ul>
          <p>Ship to {[o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.pincode].filter(Boolean).join(", ")}</p>
          {o.razorpayPaymentId && <p className="adm-mute">Razorpay {o.razorpayPaymentId}</p>}
        </Entry>
      ))}
    </>
  );
}
