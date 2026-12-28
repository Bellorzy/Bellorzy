import { requireUser } from "@/lib/auth";
import { listMembers, listTasks } from "@/lib/data";
import { PRIORITIES } from "@/lib/statuses";
import { createTask } from "../../actions";
import { PersonPicker, Save } from "../controls";
import { TaskRow } from "../TaskRow";
import { Empty, Head, Tabs } from "../ui";
import { today } from "../when";

export const metadata = { title: "Tasks" };

export default async function Tasks({ searchParams }: { searchParams: Promise<{ who?: string; done?: string; error?: string }> }) {
  const me = await requireUser();
  const sp = await searchParams;
  const admin = me.role === "admin";
  const who = admin ? sp.who ?? "me" : "me"; // members only ever see their own
  const done = sp.done === "1";
  const [members, tasks] = await Promise.all([admin ? listMembers() : [], listTasks({ assigneeId: who === "all" ? undefined : who === "me" ? me.id : who, includeDone: done })]);
  const active = members.filter((m) => m.active);
  const now = today();
  const week = new Date(Date.parse(now) + 7 * 864e5).toISOString().slice(0, 10);
  const open = tasks.filter((t) => t.status !== "done");
  const sections = [
    ["Late", open.filter((t) => t.dueOn && t.dueOn < now)],
    ["Next 7 days", open.filter((t) => t.dueOn && t.dueOn >= now && t.dueOn <= week)],
    ["Later", open.filter((t) => t.dueOn && t.dueOn > week)],
    ["No date", open.filter((t) => !t.dueOn)],
    ["Done", tasks.filter((t) => t.status === "done")],
  ] as const;
  const q = (w: string, d: boolean) => `/portal/tasks?who=${w}${d ? "&done=1" : ""}`;
  const person = members.find((m) => m.id === who);

  return (
    <>
      <Head title="Tasks">{admin ? "Who’s doing what, by when." : "Your work, by date. Add your own, or get some from an admin."}</Head>
      {sp.error === "title" && <p className="adm-alert">Give the task a title.</p>}
      <form action={createTask} className={`adm-slab adm-new-task${admin ? "" : " is-own"}`}>
        <label className="wide">New task<input name="title" required maxLength={160} placeholder="Book the seminar hall" /></label>
        {admin && <label>For<select name="assigneeId" defaultValue={person?.active ? person.id : me.id}>{active.map((m) => <option key={m.id} value={m.id}>{m.id === me.id ? "Me" : m.name}</option>)}</select></label>}
        <label>Due<input name="dueOn" type="date" /></label>
        <label>Priority<select name="priority" defaultValue="normal">{PRIORITIES.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}</select></label>
        <details className="wide"><summary>Add details</summary><textarea name="description" aria-label="Details" maxLength={2000} /></details>
        <Save busy="Adding…">Add task</Save>
      </form>
      <div className="adm-bar">
        <Tabs items={[...(admin ? [{ href: q("me", done), label: "Mine", on: who === "me" }, { href: q("all", done), label: "Everyone", on: who === "all" }] : []), { href: q(who, !done), label: "Show done", on: done }]} />
        {admin && <PersonPicker people={active.filter((m) => m.id !== me.id).map(({ id, name }) => ({ id, name }))} value={who} done={done} />}
      </div>
      {tasks.length === 0 && <Empty title={who === "me" ? "You're all done" : person ? `${person.name.split(" ")[0]} has nothing to do` : "No open tasks"}>Add one above and it shows up here.</Empty>}
      {sections.map(([name, list]) => list.length > 0 && (
        <section className="adm-section" key={name}>
          <h2 className={name === "Late" ? "is-late" : ""}>{name}</h2>
          <ul className="adm-tasks">{list.map((t) => <TaskRow key={t.id} t={t} me={admin ? undefined : me.id} />)}</ul>
        </section>
      ))}
    </>
  );
}
