import Link from "next/link";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Owl from "@/components/Owl";
import Results from "@/components/Results";
import { EventRows } from "@/components/site/EventRows";
import { getEvents } from "@/lib/data";
import { site } from "@/lib/site";

// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function Home() {
  const events = await getEvents();
  const next = events.filter((e) => e.status === "upcoming");
  const past = events.filter((e) => e.status === "past" && e.kind === "own").sort((a, b) => (b.startsOn ?? "").localeCompare(a.startsOn ?? ""));
  return (
    <>
      <main>
        <Hero />

        <section className="dark" id="mentoring">
          <div className="wrap">
            <h2>Most results stop at third place</h2>
            <Results />
            <p className="lead">We keep mentoring teams after the results are out, wherever they finished.</p>
          </div>
        </section>

        <section className="light" id="join-in">
          <div className="wrap split">
            <h2>Three ways in</h2>
            <dl className="ways">
              <div><dt><Link href="/events">Learn the basics</Link></dt><dd>Workshops start with fundamentals such as Git and GitHub, before the buzzwords.</dd></div>
              <div><dt><Link href="/projects">Build with others</Link></dt><dd>Work on our open-source project, or add your own for people to see.</dd></div>
              <div><dt><Link href="/ambassador">Bring it to your college</Link></dt><dd>Become an ambassador and start a chapter on your own campus.</dd></div>
            </dl>
          </div>
        </section>

        <section className="mist" id="events">
          <div className="wrap">
            <h2>Workshops and hackathons</h2>
            <EventRows events={[...next, ...past]} />
            <Link href="/events" className="x-link">See all events</Link>
          </div>
        </section>

        <section className="closing">
          <div className="wrap">
            <h2>You don’t have to be good at it yet</h2>
            <a className="button" href={site.actionHref} target="_blank" rel="noreferrer">{site.actionLabel}</a>
          </div>
          <Owl className="closing-owl" />
        </section>
      </main>
      <Footer />
    </>
  );
}
