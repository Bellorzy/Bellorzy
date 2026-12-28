import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { APPLICATION_STATUSES, listApplications } from "@/lib/data";
import { updateApplicationStatus } from "../../actions";
import { full, when } from "../when";

export default async function Applications({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireUser();
  const { status } = await searchParams;
  const rows = await listApplications(status);
  return (
    <>
      <header className="adm-head"><div><h1>Applications</h1><p className="adm-mute">People who applied to the core team from the website.</p></div></header>
      <nav className="adm-tabs">
        <Link href="/portal/applications" className={!status ? "on" : ""}>All</Link>
        {APPLICATION_STATUSES.map((s) => <Link key={s} href={`/portal/applications?status=${s}`} className={status === s ? "on" : ""}>{s}</Link>)}
      </nav>
      {rows.length === 0 ? <p className="adm-panel adm-mute">No applications here yet.</p> : (
        <div className="adm-list">
          {rows.map((a) => (
            <article key={a.id} className="adm-item">
              <div className="adm-item-top">
                <div><h3>{a.name}</h3><a href={`mailto:${a.email}`} className="adm-mute">{a.email}</a>{a.college && <span className="adm-mute"> · {a.college}</span>}</div>
                <form action={updateApplicationStatus} className="adm-status">
                  <input type="hidden" name="id" value={a.id} />
                  {APPLICATION_STATUSES.map((s) => (
                    <button key={s} name="status" value={s} className={a.status === s ? `on s-${s}` : ""} aria-pressed={a.status === s}>{s}</button>
                  ))}
                </form>
              </div>
              {a.roles.length > 0 && <p className="adm-chips">{a.roles.map((r) => <span key={r}>{r}</span>)}</p>}
              {a.message && <p className="adm-msg">{a.message}</p>}
              <time className="adm-mute adm-small" title={full(a.createdAt)}>Applied {when(a.createdAt)}</time>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
