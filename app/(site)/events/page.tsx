import Page from "@/components/Page";
import { EventRows } from "@/components/site/EventRows";
import { HostForm } from "@/components/site/HostForm";
import Faq from "@/components/Faq";
import Go from "@/components/Go";
import { getEvents } from "@/lib/data";
import { seo } from "@/lib/seo";
import { SERVICES } from "@/lib/services";

export const metadata = seo("/events", "Workshops and hackathons", "Upcoming events, recaps of Bellorzy’s own workshops, and the hackathons we partner on.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const FAQ: [string, string][] = [
  ["How do I hear about the next event?", "Join our community. Dates go there first, and then on this page."],
  ["Do I need a team?", "Not to join our workshops. Each hackathon has its own rule, and you can look for teammates in our community."],
  ["Are events free?", "If an event has a fee, its page says so before you register."],
  ["Do I get a certificate?", "Yes, for our workshops. For a hackathon, check what its organiser gives."],
];

export default async function EventsPage() {
  const events = await getEvents();
  const upcoming = events.filter((e) => e.status === "upcoming").sort((a, b) => (a.startsOn ?? "9").localeCompare(b.startsOn ?? "9"));
  const past = events.filter((e) => e.status === "past").sort((a, b) => (b.startsOn ?? "").localeCompare(a.startsOn ?? ""));
  return (
    <Page title="Events" lead="Our own workshops, and the hackathons we partner on. Most of them start from zero.">
      {upcoming.map((e, i) => (
        <section className="x-next" id={i === 0 ? "upcoming" : undefined} key={e.id}>
          <div className="wrap split">
            <div>
              <p>Next up</p>
              <h2>{e.title}</h2>
            </div>
            <div>
              <p className="lead">{e.description || e.summary}</p>
              <dl><div><dt>When</dt><dd>{e.dateLabel}</dd></div><div><dt>Where</dt><dd>{e.location || "To be announced"}</dd></div><div><dt>Registration</dt><dd>{e.link ? "Open" : "Not open yet"}</dd></div></dl>
              <div className="x-btn-row">{e.link && <a className="x-btn" href={e.link} target="_blank" rel="noreferrer">Register</a>}<Go href={`/events/${e.id}`} className={e.link ? "x-btn x-ghost" : "x-btn"}>See details</Go></div>
            </div>
          </div>
        </section>
      ))}
      {upcoming.length === 0 && (
        <section className="x-next" id="upcoming">
          <div className="wrap split">
            <h2>Upcoming events</h2>
            <div><p className="lead">Our next event is in the works. Join our community to hear about registrations first.</p><Go className="x-btn s-cta" href="/join">Get event updates</Go></div>
          </div>
        </section>
      )}
      <section className="light" id="past"><div className="wrap"><h2>Past events</h2><EventRows events={past} /></div></section>
      <section className="mist" id="host">
        <div className="wrap split">
          <div>
            <h2>Host one with us</h2>
            <dl className="x-offers">{SERVICES.map((o) => <div key={o.slug}><dt><Go href={`/services/${o.slug}`}>{o.name}</Go></dt><dd>{o.short}</dd></div>)}</dl>
          </div>
          <HostForm />
        </div>
      </section>
      <section><div className="wrap split"><h2>Common questions</h2><Faq items={FAQ} /></div></section>
    </Page>
  );
}
