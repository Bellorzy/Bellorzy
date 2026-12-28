import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listAmbassadorApps } from "@/lib/data";
import { AMB_STATUSES } from "@/lib/statuses";
import { setAmbassadorStatus } from "../../actions";
import { full, when } from "../when";

export const metadata = { title: "Ambassadors" };

export default async function Ambassadors({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireUser();
  const { status } = await searchParams;
  const all = await listAmbassadorApps();
  const rows = status ? all.filter((r) => r.status === status) : all;
  return (
    <>
      <header className="adm-head"><div><h1>Ambassadors</h1><p className="adm-mute">Applied → interview → onboarding → ambassador. Move people along as you talk to them.</p></div></header>
      <nav className="adm-tabs">
        <Link href="/portal/ambassadors" className={!status ? "on" : ""}>All {all.length}</Link>
        {AMB_STATUSES.map((s) => <Link key={s} href={`/portal/ambassadors?status=${s}`} className={status === s ? "on" : ""}>{s} {all.filter((r) => r.status === s).length}</Link>)}
      </nav>
      <div className="adm-list">
        {rows.length === 0 && <p className="adm-panel adm-mute">Nobody here.</p>}
        {rows.map((r) => (
          <article className={`adm-item${r.status === "declined" ? " done" : ""}`} key={r.id}>
            <div className="adm-item-top">
              <div><h3>{r.name}</h3><span className="adm-mute">{r.college}{r.city && `, ${r.city}`}{r.year && ` · ${r.year}`}</span><br /><a className="adm-link adm-small" href={`mailto:${r.email}`}>{r.email}</a> <span className="adm-small">· {r.phone}</span></div>
              <form action={setAmbassadorStatus} className="adm-status"><input type="hidden" name="id" value={r.id} />
                {AMB_STATUSES.map((s) => <button key={s} name="status" value={s} className={r.status === s ? `on s-${s}` : ""}>{s}</button>)}
              </form>
            </div>
            <p className="adm-msg">{r.why}</p>
            {r.links && <p className="adm-small">Links: {r.links}</p>}
            <time className="adm-mute adm-small" title={full(r.createdAt)}>Applied {when(r.createdAt)}</time>
          </article>
        ))}
      </div>
    </>
  );
}
