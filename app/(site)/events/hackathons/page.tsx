import EventPhoto from "@/components/EventPhoto";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Proof from "@/components/Proof";
import { getEvents } from "@/lib/data";
import { isHackathon, pastOf } from "@/lib/events";
import { photosOf } from "@/lib/photos";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/events/hackathons", "Hackathons", "How Bellorzy helps students enter hackathons, before, during and after, and the ones we have partnered on.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function HackathonsPage() {
  const hacks = pastOf(await getEvents()).filter(isHackathon), photo = photosOf("corporate-glitch-26")[1];
  return (
    <Page quiet title="Hackathons" lead="We don’t run them alone. We partner with organisers, and help students take part.">
      <JsonLd data={{ "@graph": [crumbs(["Events", "/events"], ["Hackathons", "/events/hackathons"])] }} />
      <section>
        <div className="wrap n-side">
          <div>
            <h2>If you want to enter one</h2>
            <dl className="ways s-gap"><div><dt>Before</dt><dd>Find teammates in our community, and get a first look at your idea.</dd></div><div><dt>During</dt><dd>When we are at the venue, look for us. We help teams who are stuck.</dd></div><div><dt>After</dt><dd>Did not win? Send us the project. We tell you what to improve.</dd></div></dl>
          </div>
          <figure><EventPhoto photo={photo} sizes="(max-width: 1000px) 92vw, 680px" /><figcaption>Our team at Corporate Glitch’26, in Noida.</figcaption></figure>
        </div>
      </section>
      {hacks.length > 0 && <section className="mist"><div className="wrap"><h2>Hackathons we partnered on</h2><Proof events={hacks} /></div></section>}
      <section><div className="wrap is-slim n-two"><div><h2>Find your team</h2><p>Ask in the community. People look for teammates there.</p><Go className="x-link" href="/community/join">Join Bellorzy</Go></div><div><h2>Organising one?</h2><p>See what a community partner does for you.</p><Go className="x-link" href="/services/partners">Discover event partnerships</Go></div></div></section>
    </Page>
  );
}
