import type { listTasks } from "@/lib/data";
import { TASK_STATUSES } from "@/lib/statuses";
import { deleteTask, setTaskStatus } from "../actions";
import { Confirm, Status } from "./controls";
import { day, today } from "./when";

type Task = Awaited<ReturnType<typeof listTasks>>[number];

export function TaskRow({ t, compact }: { t: Task; compact?: boolean }) {
  const done = t.status === "done";
  const late = !done && !!t.dueOn && t.dueOn < today();
  return (
    <li className={`adm-task${done ? " is-done" : ""}`}>
      <form action={setTaskStatus}><input type="hidden" name="id" value={t.id} /><button className="tick" name="status" value={done ? "todo" : "done"} aria-label={done ? `Reopen ${t.title}` : `Mark ${t.title} done`} /></form>
      <div>
        <b>{t.title}</b>
        {t.description && !compact && <p>{t.description}</p>}
        <p className="meta">
          {t.priority === "high" && <span className="is-high">High priority</span>}
          {t.dueOn && <span className={late ? "is-late" : ""}>{late ? "Was due" : "Due"} {day(t.dueOn)}</span>}
          {!compact && <span>{t.assigneeName ?? "Nobody yet"}</span>}
          {compact && t.status === "doing" && <span>In progress</span>}
        </p>
      </div>
      {!compact && (
        <div className="adm-task-side">
          <Status action={setTaskStatus} id={t.id} options={TASK_STATUSES} value={t.status} labels={{ todo: "To do", doing: "Doing", done: "Done" }} />
          <Confirm action={deleteTask} id={t.id} ask="Delete" yes="Delete task" />
        </div>
      )}
    </li>
  );
}
