import Faq from "@/components/Faq";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Rows from "@/components/Rows";
import EventPhoto from "@/components/EventPhoto";
import { getEvents, getStats } from "@/lib/data";
import { COMMUNITY_FAQ, FOUNDRY_NOTE, WAYS } from "@/lib/faq";
import { photosOf } from "@/lib/photos";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/community", "Community", "A free community for students in India who want to learn, build and enter hackathons together. Any college, any year, no coding needed.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;


export default async function CommunityPage() {
  const [stats, events] = await Promise.all([getStats(), getEvents()]);
  const next = events.find((e) => e.status === "upcoming"), [crowd] = photosOf("corporate-glitch-26");
  return (
    <Page title="Find your people. Build something together." lead="A free community for students who want to make things. Any college in India, any year, any branch." action={<Go className="x-btn" href="/community/join">Join Bellorzy</Go>}>
      <JsonLd data={{ "@graph": [crumbs(["Community", "/community"])] }} />
      <section>
        <div className="wrap">
          <figure className="h-photo"><EventPhoto photo={crowd} sizes="(max-width: 1240px) 92vw, 1160px" /><figcaption>Corporate Glitch’26, at Paytm in Noida. We were a community partner.</figcaption></figure>
          <div className="split">
            <h2>Who can join</h2>
            <dl className="ways">
              <div><dt>Beginners</dt><dd>You don’t need to know coding. Our workshops start from zero.</dd></div>
              <div><dt>Students from any college</dt><dd>We are not a club of one campus. More than {stats.community} people are in the community.</dd></div>
              <div><dt>People who don’t code</dt><dd>Designers, writers and organisers are just as useful here.</dd></div>
            </dl>
          </div>
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>Find your place in it</h2>
          <Rows items={[
            { title: "Learn and build", text: next ? `Next up: ${next.title}, ${next.dateLabel}.` : "Workshops and hackathons. Dates go to the community first.", href: "/events", go: "Explore events" },
            { title: "Take an opportunity", text: "Contribute, write, speak, organise. Each one is open now.", href: "/community/opportunities", go: "See member opportunities" },
            { title: "Start it at your college", text: "Run Bellorzy events on your own campus.", href: "/ambassador", go: "Become a campus ambassador" },
          ]} />
        </div>
      </section>
      <section id="join">
        <div className="wrap split">
          <div>
            <h2>Four ways to be part of it</h2>
            <p className="lead">Start with the first. The others are there when you want more.</p>
            <p className="s-gap x-muted">{FOUNDRY_NOTE} <Go className="x-inline" href="/team">Meet The Foundry</Go></p>
          </div>
          <ol className="x-steps">{WAYS.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p><Go className="x-link" href={w.href}>{w.go}</Go></li>)}</ol>
        </div>
      </section>
      <section className="mist">
        <div className="wrap split">
          <div><h2>Good to know</h2><p className="lead">Be kind, be honest, give credit, and don’t spam.</p><Go className="x-link" href="/guidelines">Read the guidelines</Go></div>
          <Faq items={COMMUNITY_FAQ} />
        </div>
      </section>
    </Page>
  );
}
