import Link from "next/link";
import { recentActivity } from "@/lib/activity";
import { requireUser } from "@/lib/auth";
import { dashboardCounts, listTasks } from "@/lib/data";
import { setTaskStatus } from "../actions";
import { full, when } from "./when";

const ICON: Record<string, string> = { application: "＋", message: "✉", auth: "→", member: "★", event: "◆", ambassador: "✦", project: "⌘", article: "¶", review: "✓", order: "₹", task: "☐", content: "✎" };

export default async function Overview({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requireUser();
  const { error } = await searchParams;
  const [c, feed, mine] = await Promise.all([dashboardCounts(me.id), recentActivity(40), listTasks({ assigneeId: me.id })]);
  const cards = [
    ["Your open tasks", c.myTasks, "/portal/tasks"],
    ["To review", c.pendingArticles + c.pendingProjects, "/portal/review"],
    ["Host requests", c.newEventReq, "/portal/events#requests"],
    ["Ambassador applicants", c.newAmb, "/portal/ambassadors"],
    ["Orders to ship", c.paidOrders, "/portal/orders"],
    ["Core-team applications", c.newApps, "/portal/applications?status=new"],
  ] as const;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <header className="adm-head"><div><h1>Hi {me.name.split(" ")[0]}</h1><p className="adm-mute">{me.designation ? `${me.designation} · ` : ""}Here&rsquo;s what needs you.</p></div></header>
      {error === "admins-only" && <p className="adm-alert">That page is for admins only.</p>}
      <section className="adm-stats">
        {cards.map(([label, n, href]) => (
          <Link key={label} href={href} className={`adm-stat${n > 0 ? " hot" : ""}`}><b>{n}</b><span>{label}</span></Link>
        ))}
      </section>
      <div className="adm-grid2">
        <section className="adm-panel">
          <h2>Your tasks</h2>
          {mine.length === 0 ? <p className="adm-mute">Nothing assigned to you. <Link className="adm-link" href="/portal/tasks">See all tasks</Link></p> : mine.slice(0, 8).map((t) => (
            <div className="adm-task" key={t.id}>
              <form action={setTaskStatus}><input type="hidden" name="id" value={t.id} /><button className="tick" name="status" value="done" title="Mark done" /></form>
              <div><b>{t.title}</b><div className="meta"><span className={`adm-pill ${t.priority}`}>{t.priority}</span>{t.dueOn && <span className={`adm-pill${t.dueOn < today ? " late" : ""}`}>due {t.dueOn}</span>}<span>{t.status === "doing" ? "in progress" : ""}</span></div></div>
              <span />
            </div>
          ))}
        </section>
        <section className="adm-panel">
          <h2>Activity</h2>
          {feed.length === 0 ? <p className="adm-mute">Nothing yet.</p> : (
            <ol className="adm-feed">
              {feed.map((a) => (
                <li key={a.id} data-type={a.type.split(".")[0]}>
                  <i>{ICON[a.type.split(".")[0]] ?? "•"}</i>
                  <span>{a.summary}</span>
                  <time title={full(a.createdAt)}>{when(a.createdAt)}</time>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
