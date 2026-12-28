import Link from "next/link";
import Owl from "@/components/Owl";
import { recentActivity } from "@/lib/activity";
import { requireUser } from "@/lib/auth";
import { dashboardCounts, listMembers, listTasks, myTeamSubmissions } from "@/lib/data";
import { createTask } from "../actions";
import { Save } from "./controls";
import { Sent } from "./Sent";
import { TaskRow } from "./TaskRow";
import { full, when } from "./when";

type Me = { id: string; name: string };
type Waiting = readonly [n: number, one: string, many: string, href: string];

export default async function Overview({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const me = await requireUser();
  const { error, sent } = await searchParams;
  return (
    <>
      {error === "admins-only" && <p className="adm-alert">That page is for admins only.</p>}
      {me.role === "admin" ? <AdminOverview me={me} /> : <MemberOverview me={me} sent={!!sent} />}
    </>
  );
}

function Hero({ name, waiting }: { name: string; waiting: readonly Waiting[] }) {
  const now = waiting.filter(([n]) => n > 0);
  const quiet = now.length === 0;
  return (
    <section className={`adm-hero ${quiet ? "is-quiet" : "is-busy"}`}>
      <div>
        <h1>Hi {name.split(" ")[0]}</h1>
        {quiet ? <p>Nothing is waiting for you. The owl is asleep.</p> : (
          <ul className={now.length > 4 ? "is-many" : ""}>
            {now.map(([n, one, many, href]) => <li key={many}><Link href={href}><b>{n}</b><span>{n === 1 ? one : many}</span></Link></li>)}
          </ul>
        )}
      </div>
      <Owl asleep={quiet} className={`adm-owl${quiet ? " is-asleep" : ""}`} />
    </section>
  );
}

/** `me` is set for members, who can't look at anyone else's tasks. */
function MyTasks({ tasks, me }: { tasks: Awaited<ReturnType<typeof listTasks>>; me?: string }) {
  const own = tasks.length > 0 || !!me;
  return (
    <section>
      <h2>Your tasks</h2>
      <form action={createTask} className="adm-quick">
        <input name="title" required maxLength={160} placeholder="Add a task for yourself" aria-label="New task" />
        <Save busy="Adding…">Add</Save>
      </form>
      {tasks.length > 0 && <ul className="adm-tasks">{tasks.slice(0, 6).map((t) => <TaskRow key={t.id} t={t} compact me={me} />)}</ul>}
      <Link className="adm-link" href={own ? "/portal/tasks" : "/portal/tasks?who=all"}>{own ? "All your tasks" : "See everyone's tasks"}</Link>
    </section>
  );
}

/** Members see their own work, and nothing about anyone else. */
async function MemberOverview({ me, sent }: { me: Me; sent: boolean }) {
  const [tasks, mine] = await Promise.all([listTasks({ assigneeId: me.id }), myTeamSubmissions(me.id)]);
  const posts = mine.posts.filter((p) => p.status === "rejected");
  const events = mine.events.filter((e) => e.review === "rejected");
  return (
    <>
      <Hero name={me.name} waiting={[
        [tasks.length, "task for you", "tasks for you", "/portal/tasks"],
        [posts.length, "post to fix and send again", "posts to fix and send again", posts.length === 1 ? `/portal/write?edit=${posts[0].id}` : "#sent"],
        [events.length, "event to fix and send again", "events to fix and send again", events.length === 1 ? `/portal/events?edit=${encodeURIComponent(events[0].id)}` : "#sent"],
      ]} />
      {sent && <p className="adm-ok">Sent to the admins. You&apos;ll see here what they decide.</p>}
      <div className="adm-two">
        <MyTasks tasks={tasks} me={me.id} />
        <section id="sent">
          <h2>What you&rsquo;ve sent in</h2>
          <p className="adm-links adm-start"><Link className="adm-link" href="/portal/write">Write a post</Link><Link className="adm-link" href="/portal/events">Send in an event</Link></p>
          <Sent {...mine} />
        </section>
      </div>
    </>
  );
}

async function AdminOverview({ me }: { me: Me }) {
  const [c, feed, mine, members] = await Promise.all([dashboardCounts(me.id), recentActivity(10), listTasks({ assigneeId: me.id }), listMembers()]);
  const seen = members.filter((m) => m.active && m.lastLoginAt).sort((a, b) => +new Date(b.lastLoginAt!) - +new Date(a.lastLoginAt!));
  const never = members.filter((m) => m.active && !m.lastLoginAt).length;
  return (
    <>
      <Hero name={me.name} waiting={[
        [c.myTasks, "task for you", "tasks for you", "/portal/tasks"],
        [c.pendingEvents, "event to approve", "events to approve", "/portal/review#events"],
        [c.pendingArticles, "post to approve", "posts to approve", "/portal/review#articles"],
        [c.pendingProjects, "project to approve", "projects to approve", "/portal/review#projects"],
        [c.newEventReq, "request to host an event", "requests to host an event", "/portal/events#requests"],
        [c.newAmb, "new ambassador application", "new ambassador applications", "/portal/ambassadors?status=applied"],
        [c.newApps, "new team application", "new team applications", "/portal/applications?status=new"],
        [c.openMsgs, "message to answer", "messages to answer", "/portal/messages"],
        [c.paidOrders, "order to ship", "orders to ship", "/portal/orders?status=paid"],
      ]} />
      <div className="adm-two">
        <MyTasks tasks={mine} />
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
