import Link from "next/link";
import Owl from "@/components/Owl";
import { recentActivity } from "@/lib/activity";
import { requireUser } from "@/lib/auth";
import { dashboardCounts, listMembers, listTasks } from "@/lib/data";
import { createTask } from "../actions";
import { Save } from "./controls";
import { TaskRow } from "./TaskRow";
import { full, when } from "./when";

export default async function Overview({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requireUser();
  const { error } = await searchParams;
  const [c, feed, mine, members] = await Promise.all([dashboardCounts(me.id), recentActivity(10, me.role === "admin"), listTasks({ assigneeId: me.id }), listMembers()]);
  const waiting = ([
    [c.myTasks, "task for you", "tasks for you", "/portal/tasks"],
    [c.pendingArticles, "article to review", "articles to review", "/portal/review"],
    [c.pendingProjects, "project to review", "projects to review", "/portal/review#projects"],
    [c.newEventReq, "request to host an event", "requests to host an event", "/portal/events#requests"],
    [c.newAmb, "new ambassador application", "new ambassador applications", "/portal/ambassadors?status=applied"],
    [c.newApps, "new team application", "new team applications", "/portal/applications?status=new"],
    [c.openMsgs, "message to answer", "messages to answer", "/portal/messages"],
    [me.role === "admin" ? c.paidOrders : 0, "order to ship", "orders to ship", "/portal/orders?status=paid"],
  ] as const).filter(([n]) => n > 0);
  const quiet = waiting.length === 0;
  const seen = members.filter((m) => m.active && m.lastLoginAt).sort((a, b) => +new Date(b.lastLoginAt!) - +new Date(a.lastLoginAt!));
  const never = members.filter((m) => m.active && !m.lastLoginAt).length;

  return (
    <>
      <section className={`adm-hero ${quiet ? "is-quiet" : "is-busy"}`}>
        <div>
          <h1>Hi {me.name.split(" ")[0]}</h1>
          {quiet ? <p>Nothing is waiting for you. The owl is asleep.</p> : (
            <ul className={waiting.length > 4 ? "is-many" : ""}>
              {waiting.map(([n, one, many, href]) => <li key={href + many}><Link href={href}><b>{n}</b><span>{n === 1 ? one : many}</span></Link></li>)}
            </ul>
          )}
        </div>
        <Owl asleep={quiet} className={`adm-owl${quiet ? " is-asleep" : ""}`} />
      </section>
      {error === "admins-only" && <p className="adm-alert">That page is for admins only.</p>}
      <div className="adm-two">
        <section>
          <h2>Your tasks</h2>
          <form action={createTask} className="adm-quick">
            <input name="title" required maxLength={160} placeholder="Add a task for yourself" aria-label="New task" />
            <Save busy="Adding…">Add</Save>
          </form>
          {mine.length > 0 && <ul className="adm-tasks">{mine.slice(0, 6).map((t) => <TaskRow key={t.id} t={t} compact />)}</ul>}
          <Link className="adm-link" href={mine.length ? "/portal/tasks" : "/portal/tasks?who=all"}>{mine.length ? "All your tasks" : "See everyone's tasks"}</Link>
        </section>
        <div className="adm-stack">
          <section>
            <h2>Lately</h2>
            {feed.length === 0 ? <p className="adm-mute">New applications, posts and finished tasks will show here.</p> : (
              <ol className="adm-feed">{feed.map((a) => <li key={a.id}><span>{a.summary}</span><time title={full(a.createdAt)}>{when(a.createdAt)}</time></li>)}</ol>
            )}
          </section>
          <section>
            <h2>Who&rsquo;s been in</h2>
            <ol className="adm-feed">{seen.slice(0, 5).map((m) => <li key={m.id}><span>{m.id === me.id ? "You" : m.name}</span><time title={full(m.lastLoginAt!)}>{when(m.lastLoginAt)}</time></li>)}</ol>
            {never > 0 && <p className="adm-mute">{never} {never === 1 ? "person hasn't" : "people haven't"} signed in yet.</p>}
          </section>
        </div>
      </div>
    </>
  );
}
