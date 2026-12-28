import { requireUser } from "@/lib/auth";
import { allEventsForPortal } from "@/lib/data";
import { REQUEST_STATUSES } from "@/lib/statuses";
import { saveEvent, setRequestStatus } from "../../actions";
import { full, when } from "../when";

export const metadata = { title: "Events" };
type Ev = Awaited<ReturnType<typeof allEventsForPortal>>["events"][number];

function EventForm({ e }: { e?: Ev }) {
  return (
    <form action={saveEvent} className="adm-form" style={{ marginTop: 14 }}>
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="row">
        <label>Title<input name="title" defaultValue={e?.title} required /></label>
        <label>Hosted by<select name="kind" defaultValue={e?.kind ?? "own"}><option value="own">Us</option><option value="partner">Partner (we're community partner)</option></select></label>
        <label>Status<select name="status" defaultValue={e?.status ?? "upcoming"}><option value="upcoming">Upcoming</option><option value="past">Past</option></select></label>
      </div>
      <div className="row">
        <label>Date shown<input name="dateLabel" defaultValue={e?.dateLabel} placeholder="10 Oct 2026 / Coming soon" /></label>
        <label>Date (for sorting)<input name="startsOn" type="date" defaultValue={e?.startsOn ?? ""} /></label>
        <label>Location<input name="location" defaultValue={e?.location} /></label>
        <label>Format<input name="format" defaultValue={e?.format} placeholder="Workshop · 3 hrs" /></label>
      </div>
      <label>One-line summary<input name="summary" defaultValue={e?.summary} maxLength={200} /></label>
      <label>Description<textarea name="description" defaultValue={e?.description} /></label>
      <label>Facts — up to 3 lines, “big | small”<textarea name="facts" defaultValue={e?.facts.map((f) => f.join(" | ")).join("\n")} placeholder={"50+ | participants\n6 hrs | 12 – 6 PM"} style={{ minHeight: 70 }} /></label>
      <div className="row">
        <label>Registration / event link<input name="link" type="url" defaultValue={e?.link ?? ""} /></label>
        <label>Order (lower first)<input name="sortOrder" type="number" defaultValue={e?.sortOrder ?? 0} /></label>
        <label style={{ alignContent: "end" }}><span><input type="checkbox" name="published" defaultChecked={e?.published ?? true} style={{ width: "auto" }} /> Show on site</span></label>
      </div>
      <div><button className="adm-btn red adm-btn-sm">{e ? "Save changes" : "Create event"}</button></div>
    </form>
  );
}

export default async function Events({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const { events, requests } = await allEventsForPortal();
  return (
    <>
      <header className="adm-head"><div><h1>Events</h1><p className="adm-mute">What shows on /events, and requests from people who want to host with us.</p></div></header>
      {sp.saved && <p className="adm-ok">Saved — the site is updated.</p>}
      {sp.error && <p className="adm-alert">Give the event a title.</p>}
      <details className="adm-panel"><summary>Add an event</summary><EventForm /></details>
      <div className="adm-list" style={{ marginBottom: 36 }}>
        {events.map((e) => (
          <details className="adm-item" key={e.id}>
            <summary style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <span>{e.title} <span className="adm-mute adm-small">· {e.dateLabel} · {e.kind === "own" ? "ours" : "partner"}</span></span>
              <span className="adm-chips"><span>{e.status}</span>{!e.published && <span>hidden</span>}</span>
            </summary>
            <EventForm e={e} />
          </details>
        ))}
      </div>
      <h2 id="requests" style={{ font: "700 22px var(--f-d)", margin: "0 0 12px" }}>Host requests · {requests.length}</h2>
      <div className="adm-list">
        {requests.length === 0 && <p className="adm-panel adm-mute">No requests yet. They come from the “Host your event with us” form.</p>}
        {requests.map((r) => (
          <article className={`adm-item${r.status === "declined" ? " done" : ""}`} key={r.id}>
            <div className="adm-item-top">
              <div><h3>{r.organisation}</h3><span className="adm-mute">{r.eventType} · {r.name} · <a className="adm-link" href={`mailto:${r.email}`}>{r.email}</a>{r.phone && ` · ${r.phone}`}</span></div>
              <form action={setRequestStatus} className="adm-status"><input type="hidden" name="id" value={r.id} />
                {REQUEST_STATUSES.map((s) => <button key={s} name="status" value={s} className={r.status === s ? `on s-${s}` : ""}>{s}</button>)}
              </form>
            </div>
            <p className="adm-small adm-mute">When: {r.preferredDate || "—"} · Audience: {r.audience || "—"}</p>
            <p className="adm-msg">{r.details}</p>
            <time className="adm-mute adm-small" title={full(r.createdAt)}>Received {when(r.createdAt)}</time>
          </article>
        ))}
      </div>
    </>
  );
}
