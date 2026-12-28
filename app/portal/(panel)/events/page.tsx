import { requireUser } from "@/lib/auth";
import { allEventsForPortal } from "@/lib/data";
import { REQUEST_STATUSES } from "@/lib/statuses";
import { saveEvent, setRequestStatus } from "../../actions";
import { Save, Status } from "../controls";
import { Empty, Entry, Head, Mail } from "../ui";

export const metadata = { title: "Events" };
type Ev = Awaited<ReturnType<typeof allEventsForPortal>>["events"][number];

function EventForm({ e }: { e?: Ev }) {
  return (
    <form action={saveEvent} className="adm-form">
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="row">
        <label>Title<input name="title" defaultValue={e?.title} required /></label>
        <label>Hosted by<select name="kind" defaultValue={e?.kind ?? "own"}><option value="own">Us</option><option value="partner">A partner</option></select></label>
        <label>Status<select name="status" defaultValue={e?.status ?? "upcoming"}><option value="upcoming">Upcoming</option><option value="past">Past</option></select></label>
      </div>
      <div className="row">
        <label>Date shown<input name="dateLabel" defaultValue={e?.dateLabel} placeholder="10 Oct 2026" /></label>
        <label>Date, for sorting<input name="startsOn" type="date" defaultValue={e?.startsOn ?? ""} /></label>
        <label>Location<input name="location" defaultValue={e?.location} /></label>
        <label>Format<input name="format" defaultValue={e?.format} placeholder="Workshop, 3 hrs" /></label>
      </div>
      <label>One-line summary<input name="summary" defaultValue={e?.summary} maxLength={200} /></label>
      <label>Description<textarea name="description" defaultValue={e?.description} /></label>
      <label>Up to 3 facts, one per line: big | small<textarea name="facts" defaultValue={e?.facts.map((f) => f.join(" | ")).join("\n")} placeholder={"50+ | participants\n6 hrs | 12 – 6 PM"} /></label>
      <div className="row">
        <label>Registration / event link<input name="link" type="url" defaultValue={e?.link ?? ""} /></label>
        <label>Order, lowest first<input name="sortOrder" type="number" defaultValue={e?.sortOrder ?? 0} /></label>
        <label className="adm-check"><input type="checkbox" name="published" defaultChecked={e?.published ?? true} /> Show on the site</label>
      </div>
      <div><Save>{e ? "Save changes" : "Create event"}</Save></div>
    </form>
  );
}

export default async function Events({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const { events, requests } = await allEventsForPortal();
  const LABELS = { new: "New", talking: "Talking", confirmed: "Confirmed", declined: "Declined" };
  return (
    <>
      <Head title="Events">What shows on the Events page, and people who want to host one with us.</Head>
      {sp.saved && <p className="adm-ok">Saved. The site is up to date.</p>}
      {sp.error && <p className="adm-alert">Give the event a title.</p>}
      {requests.length > 0 && (
        <section className="adm-section" id="requests">
          <h2>Requests to host</h2>
          {requests.map((r) => (
            <Entry key={r.id} title={r.organisation} faded={r.status === "declined"} at={r.createdAt} verb="Sent"
              who={<><p>{r.eventType}</p><p>{r.name}</p><p><Mail to={r.email} /></p>{r.phone && <p>{r.phone}</p>}</>}
              actions={<Status action={setRequestStatus} id={r.id} options={REQUEST_STATUSES} value={r.status} labels={LABELS} />}>
              <p className="adm-said">{r.details}</p>
              {(r.preferredDate || r.audience) && <p className="adm-mute">{[r.preferredDate && `When: ${r.preferredDate}`, r.audience && `Audience: ${r.audience}`].filter(Boolean).join(". ")}</p>}
            </Entry>
          ))}
        </section>
      )}
      <section className="adm-section">
        <h2>On the site</h2>
        <details className="adm-fold is-new"><summary>Add an event</summary><EventForm /></details>
        {events.length === 0 && <Empty title="No events yet">Add the first one above.</Empty>}
        {events.map((e) => (
          <details className="adm-fold" key={e.id}>
            <summary><b>{e.title}</b><span>{e.dateLabel}</span><span>{!e.published ? "Hidden" : e.status === "upcoming" ? "Upcoming" : "Past"}{e.kind === "partner" && ", partner"}</span></summary>
            <EventForm e={e} />
          </details>
        ))}
      </section>
    </>
  );
}
