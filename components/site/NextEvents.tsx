import Go from "../Go";
import type { EventItem } from "@/lib/types";

/** Every event that is still to come. When nothing is open it says so, and how to hear about the next one. */
export default function NextEvents({ events }: { events: EventItem[] }) {
  if (!events.length) return (
    <section className="x-next" id="upcoming">
      <div className="wrap split">
        <h2>Nothing is open right now</h2>
        <div><p className="lead">Our next event is in the works. Join our community to hear about registrations first.</p><Go className="x-btn s-cta" href="/join">Get event updates</Go></div>
      </div>
    </section>
  );
  return events.map((e, i) => (
    <section className="x-next" id={i === 0 ? "upcoming" : undefined} key={e.id}>
      <div className="wrap split">
        <div><p>Next up</p><h2>{e.title}</h2></div>
        <div>
          <p className="lead">{e.description || e.summary}</p>
          <dl><div><dt>When</dt><dd>{e.dateLabel}</dd></div><div><dt>Where</dt><dd>{e.location || "To be announced"}</dd></div><div><dt>Registration</dt><dd>{e.link ? "Open" : "Not open yet"}</dd></div></dl>
          <div className="x-btn-row">{e.link && <a className="x-btn" href={e.link} target="_blank" rel="noreferrer">Register</a>}<Go href={`/events/${e.id}`} className={e.link ? "x-link" : "x-btn"}>See the details</Go></div>
        </div>
      </div>
    </section>
  ));
}
