import { requireUser } from "@/lib/auth";
import { listMessages } from "@/lib/data";
import { toggleMessage } from "../../actions";
import { full, when } from "../when";

export default async function Messages() {
  await requireUser();
  const rows = await listMessages();
  return (
    <>
      <header className="adm-head"><div><h1>Messages</h1><p className="adm-mute">From the contact form. Open ones first.</p></div></header>
      {rows.length === 0 ? <p className="adm-panel adm-mute">No messages yet.</p> : (
        <div className="adm-list">
          {rows.map((m) => (
            <article key={m.id} className={`adm-item${m.handled ? " done" : ""}`}>
              <div className="adm-item-top">
                <div><h3>{m.name}</h3><a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message to Bellorzy")}`} className="adm-mute">{m.email}</a></div>
                <form action={toggleMessage}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="handled" value={m.handled ? "0" : "1"} />
                  <button className="adm-btn adm-btn-sm">{m.handled ? "Reopen" : "Mark handled"}</button>
                </form>
              </div>
              <p className="adm-msg">{m.body}</p>
              <time className="adm-mute adm-small" title={full(m.createdAt)}>{when(m.createdAt)}</time>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
