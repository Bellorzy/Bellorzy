import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import NextEvents from "@/components/site/NextEvents";
import { getEvents } from "@/lib/data";
import { upcomingOf } from "@/lib/events";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/events/upcoming", "Upcoming events", "Bellorzy events you can still join, and how we announce the next one.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function UpcomingPage() {
  const next = upcomingOf(await getEvents());
  return (
    <Page quiet title="Upcoming events" lead={next.length ? "What you can still join." : "What happens before the next one opens."}>
      <JsonLd data={{ "@graph": [crumbs(["Events", "/events"], ["Upcoming events", "/events/upcoming"])] }} />
      <NextEvents events={next} />
      <section>
        <div className="wrap split">
          <h2>How we announce an event</h2>
          <ol className="x-steps">
            <li><h3>The community hears first</h3><p>The date, the topic and who it is for, in our WhatsApp group.</p></li>
            <li><h3>Then it appears here</h3><p>With everything you need to decide: time, place, level and any fee.</p></li>
            <li><h3>Registration opens</h3><p>You sign up from the event’s own page. Team size is announced with the event.</p></li>
          </ol>
        </div>
      </section>
      <section className="mist"><div className="wrap is-slim n-two"><div><h2>See what they are like</h2><p>Read what happened at the last ones.</p><Go className="x-link" href="/events/past">Explore past events</Go></div><div><h2>Want one sooner?</h2><p>Ask us to run a workshop at your college.</p><Go className="x-link" href="/events/host">Host an event with us</Go></div></div></section>
    </Page>
  );
}
