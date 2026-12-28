import Page from "@/components/Page";
import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { mySubmissions } from "@/lib/data";
import { getDb, schema } from "@/lib/db";
import { requireSiteUser } from "@/lib/user-auth";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };
const rs = (p: number) => "₹" + (p / 100).toLocaleString("en-IN");

export const dynamic = "force-dynamic";

export default async function Account() {
  const user = await requireSiteUser("/account");
  const db = await getDb();
  const [{ articles, projects }, orders] = await Promise.all([
    mySubmissions(user.id),
    db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)),
  ]);
  const shown = orders.filter((o) => o.status !== "created");

  const List = ({ title, rows, base, cta }: { title: string; rows: { id: string; slug: string; title: string; status: string; reviewNote: string | null }[]; base: string; cta: [string, string] }) => (
    <div>
      <div className="x-btn-row" style={{ justifyContent: "space-between", marginBottom: 14 }}><h3>{title}</h3><a href={cta[0]} className="x-btn x-sm x-ghost">{cta[1]}</a></div>
      <div className="x-sub-list"><ul>
        {rows.length === 0 && <li className="x-muted">Nothing yet.</li>}
        {rows.map((r) => (
          <li key={r.id}>
            <span>{r.status === "published" || r.status === "approved" ? <a className="x-link" href={`${base}/${r.slug}`}>{r.title}</a> : r.title}{r.reviewNote && <><br /><small className="x-muted">Note from the team: {r.reviewNote}</small></>}</span>
            <span className={`x-status x-${r.status}`}>{r.status === "pending" ? "in review" : r.status === "hidden" ? "taken down" : r.status}</span>
          </li>
        ))}
      </ul></div>
    </div>
  );

  return (
    <Page>
    <section className="x-narrow x-wide">
      <div className="x-page-head-row">
        <div>
          <h1>{user.name}</h1>
          <p className="x-muted">{user.email}</p>
        </div>
        <form action="/api/auth/signout" method="post"><button className="x-btn x-ghost x-sm">Sign out</button></form>
      </div>
      <div className="x-grid-2" style={{ rowGap: 48 }}>
        <List title="Articles" rows={articles} base="/articles" cta={["/articles/new", "Write"]} />
        <List title="Projects" rows={projects} base="/projects" cta={["/projects/new", "Add"]} />
      </div>
      <div style={{ marginTop: 56 }}>
        <h3 style={{ marginBottom: 14 }}>Orders</h3>
        <div className="x-sub-list"><ul>
          {shown.length === 0 && <li className="x-muted">No orders yet. <a href="/merch" className="x-link">Browse merch</a></li>}
          {shown.map((o) => (
            <li key={o.id}><a className="x-link" href={`/merch/order/${o.id}`}>#{o.number} · {o.items.reduce((n, i) => n + i.qty, 0)} item(s) · {rs(o.amountPaise)}</a><span className={`x-status x-${o.status}`}>{o.status}</span></li>
          ))}
        </ul></div>
      </div>
    </section>
    </Page>
  );
}
