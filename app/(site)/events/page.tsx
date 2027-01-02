import EventPhoto from "@/components/EventPhoto";
import Faq from "@/components/Faq";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Rows from "@/components/Rows";
import NextEvents from "@/components/site/NextEvents";
import { EventRows } from "@/components/site/EventRows";
import { getEvents } from "@/lib/data";
import { isHackathon, pastOf, upcomingOf } from "@/lib/events";
import { photosOf } from "@/lib/photos";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/events", "Workshops and hackathons", "Bellorzy’s own workshops, the hackathons we partner on, and what comes next.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const FAQ: [string, string][] = [
  ["How do I hear about the next event?", "Join our community. Dates go there first, and then on this page."],
  ["Do I need a team?", "Not to join our workshops. Each hackathon has its own rule, and you can look for teammates in our community."],
  ["Are events free?", "If an event has a fee, its page says so before you register."],
  ["Do I get a certificate?", "Yes, for our workshops. For a hackathon, check what its organiser gives."],
];

export default async function EventsPage() {
  const events = await getEvents(), past = pastOf(events), [crowd] = photosOf("corporate-glitch-26");
  const shops = past.filter((e) => !isHackathon(e)).length, hacks = past.filter(isHackathon).length;
  return (
    <Page title="Events" lead="Our own workshops, and the hackathons we partner on. Most of them start from zero.">
      <JsonLd data={{ "@graph": [crumbs(["Events", "/events"])] }} />
      <NextEvents events={upcomingOf(events)} />
      <section>
        <div className="wrap">
          <h2>Two kinds of event</h2>
          <Rows items={[
            { title: "Workshops", text: "We teach. You build something and take it home.", href: "/events/workshops", go: "Explore our workshops", note: shops ? `${shops} so far` : undefined },
            { title: "Hackathons", text: "Others organise. We bring teams, and help them from sign-up to demo.", href: "/events/hackathons", go: "Explore hackathons", note: hacks ? `${hacks} so far` : undefined },
          ]} />
        </div>
      </section>
      <section className="n-photo" aria-label="At an event"><EventPhoto photo={crowd} sizes="100vw" /><p>Corporate Glitch’26, at Paytm in Noida. We were a community partner.</p></section>
      <section id="past"><div className="wrap"><h2>Latest events</h2><EventRows events={past.slice(0, 3)} /><Go className="x-link" href="/events/past">See all past events</Go></div></section>
      <section className="mist" id="host"><div className="wrap is-slim n-two"><div><h2>Bring one to your college</h2><p>Tell us the topic, the date and how many students.</p><Go className="x-link" href="/events/host">Host an event with us</Go></div><div><h2>Running a hackathon?</h2><p>We can bring students who build.</p><Go className="x-link" href="/services/partners">Discover event partnerships</Go></div></div></section>
      <section><div className="wrap split"><h2>Common questions</h2><Faq items={FAQ} /></div></section>
    </Page>
  );
}
