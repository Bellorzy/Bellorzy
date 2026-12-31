import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";
import { EventRows } from "@/components/site/EventRows";
import { HostForm } from "@/components/site/HostForm";
import { getEvents } from "@/lib/data";

export const metadata: Metadata = { title: "Events", description: "Workshops and hackathons run by Bellorzy, and the events we partner on." };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const offers = [
  ["Workshops", "Git and GitHub, web development or AI tools. Hands-on, with laptops open."],
  ["Community partnership", "We promote your hackathon and bring teams from our community."],
  ["Speaker sessions", "Students from the Foundry talk about what they have built."],
  ["Judges and mentors", "People from our team on the floor, helping your participants."],
];

export default async function EventsPage() {
  const events = await getEvents();
  const upcoming = events.filter((e) => e.status === "upcoming");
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
              <dl><div><dt>When</dt><dd>{e.dateLabel}</dd></div><div><dt>Where</dt><dd>{e.location}</dd></div></dl>
              <Link href={`/events/${e.id}`} className="x-btn">See details</Link>
            </div>
          </div>
        </section>
      ))}
      <section className="light" id="past"><div className="wrap"><h2>Past events</h2><EventRows events={past} /></div></section>
      <section className="mist" id="host">
        <div className="wrap split">
          <div>
            <h2>Host one with us</h2>
            <dl className="x-offers">{offers.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          </div>
          <HostForm />
        </div>
      </section>
    </Page>
  );
}
