import { requireUser } from "@/lib/auth";
import { allEventsForPortal, myTeamSubmissions } from "@/lib/data";
import { REQUEST_STATUSES } from "@/lib/statuses";
import { setRequestStatus } from "../../actions";
import { Status } from "../controls";
import { EventForm } from "../EventForm";
import { Sent } from "../Sent";
import { Empty, Entry, Head, Mail } from "../ui";

export const metadata = { title: "Events" };
const ERRORS: Record<string, string> = { title: "Give the event a title.", slow: "That's a lot of submissions. Try again in an hour." };

export default async function Events({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; edit?: string }> }) {
  const me = await requireUser();
  const sp = await searchParams;
  if (me.role !== "admin") {
    const mine = await myTeamSubmissions(me.id);
    const editing = mine.events.find((e) => e.id === sp.edit && e.review !== "approved");
    return (
      <>
        <Head title={editing ? "Change your event" : "Send in an event"}>An admin checks it, then it goes on the Events page. You&apos;ll see what they decide on your Overview.</Head>
        {sp.error && <p className="adm-alert">{ERRORS[sp.error] ?? "That didn't work. Try again."}</p>}
        {editing?.reviewNote && <p className="adm-alert">The admin said: {editing.reviewNote}</p>}
        <div className="adm-slab"><EventForm key={editing?.id ?? "new"} e={editing} send /></div>
        {!editing && mine.events.length > 0 && <section className="adm-section"><h2>Events you sent in</h2><Sent posts={[]} events={mine.events} /></section>}
      </>
    );
  }
  const { events, requests } = await allEventsForPortal();
  const LABELS = { new: "New", talking: "Talking", confirmed: "Confirmed", declined: "Declined" };
  return (
    <>
      <Head title="Events">What shows on the Events page, and people who want to host one with us.</Head>
      {sp.saved && <p className="adm-ok">Saved. The site is up to date.</p>}
      {sp.error && <p className="adm-alert">{ERRORS[sp.error] ?? "That didn't work. Try again."}</p>}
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
