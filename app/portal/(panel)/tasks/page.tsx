import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listMembers, listTasks } from "@/lib/data";
import { PRIORITIES, TASK_STATUSES } from "@/lib/statuses";
import { createTask, deleteTask, setTaskStatus } from "../../actions";

export const metadata = { title: "Tasks" };

export default async function Tasks({ searchParams }: { searchParams: Promise<{ who?: string; done?: string; error?: string }> }) {
  const me = await requireUser();
  const sp = await searchParams;
  const who = sp.who ?? "me";
  const [members, tasks] = await Promise.all([listMembers(), listTasks({ assigneeId: who === "all" ? undefined : who === "me" ? me.id : who, includeDone: sp.done === "1" })]);
  const active = members.filter((m) => m.active);
  const today = new Date().toISOString().slice(0, 10);
  const q = (o: Record<string, string>) => "?" + new URLSearchParams({ who, ...(sp.done ? { done: sp.done } : {}), ...o }).toString();

  return (
    <>
      <header className="adm-head"><div><h1>Tasks</h1><p className="adm-mute">Who&rsquo;s doing what, by when.</p></div></header>
      {sp.error === "title" && <p className="adm-alert">Give the task a title.</p>}
      <details className="adm-panel" open={tasks.length === 0}>
        <summary>Assign a task</summary>
        <form action={createTask} className="adm-form" style={{ marginTop: 14 }}>
          <label>Task<input name="title" required maxLength={160} placeholder="e.g. Book the seminar hall at BSA" /></label>
          <label>Details<textarea name="description" placeholder="Optional" /></label>
          <div className="row">
            <label>Assign to<select name="assigneeId" defaultValue={me.id}>{active.map((m) => <option key={m.id} value={m.id}>{m.name}{m.id === me.id ? " (you)" : ""}</option>)}</select></label>
            <label>Due<input name="dueOn" type="date" /></label>
            <label>Priority<select name="priority" defaultValue="normal">{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select></label>
          </div>
          <div><button className="adm-btn red">Add task</button></div>
        </form>
      </details>
      <nav className="adm-tabs">
        <Link href={q({ who: "me" })} className={who === "me" ? "on" : ""}>Mine</Link>
        <Link href={q({ who: "all" })} className={who === "all" ? "on" : ""}>Everyone</Link>
        {active.filter((m) => m.id !== me.id).map((m) => <Link key={m.id} href={q({ who: m.id })} className={who === m.id ? "on" : ""}>{m.name.split(" ")[0]}</Link>)}
        <Link href={q({ done: sp.done === "1" ? "" : "1" })} style={{ marginLeft: "auto" }}>{sp.done === "1" ? "Hide done" : "Show done"}</Link>
      </nav>
      <section className="adm-panel">
        {tasks.length === 0 ? <p className="adm-mute">No tasks here.</p> : tasks.map((t) => (
          <div className={`adm-task${t.status === "done" ? " done" : ""}`} key={t.id}>
            <form action={setTaskStatus}><input type="hidden" name="id" value={t.id} /><button className="tick" name="status" value={t.status === "done" ? "todo" : "done"} title={t.status === "done" ? "Reopen" : "Mark done"}>{t.status === "done" ? "✓" : ""}</button></form>
            <div>
              <b>{t.title}</b>
              {t.description && <p>{t.description}</p>}
              <div className="meta">
                <span className={`adm-pill ${t.priority}`}>{t.priority}</span>
                {t.dueOn && <span className={`adm-pill${t.dueOn < today && t.status !== "done" ? " late" : ""}`}>due {t.dueOn}</span>}
                <span>→ {t.assigneeName ?? "unassigned"}</span>
              </div>
            </div>
            <div style={{ display: "grid", gap: 6, justifyItems: "end" }}>
              <form action={setTaskStatus} className="adm-status"><input type="hidden" name="id" value={t.id} />
                {TASK_STATUSES.map((s) => <button key={s} name="status" value={s} className={t.status === s ? `on s-${s}` : ""}>{s === "doing" ? "in progress" : s}</button>)}
              </form>
              <form action={deleteTask}><input type="hidden" name="id" value={t.id} /><button className="adm-link adm-danger adm-small">Delete</button></form>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
