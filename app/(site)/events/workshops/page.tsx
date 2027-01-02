import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Proof from "@/components/Proof";
import { getEvents } from "@/lib/data";
import { isHackathon, pastOf } from "@/lib/events";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/events/workshops", "Workshops", "What happens at a Bellorzy workshop, what to bring, and the ones we have taught.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function WorkshopsPage() {
  const shops = pastOf(await getEvents()).filter((e) => !isHackathon(e));
  return (
    <Page quiet title="Workshops" lead="You watch for a few minutes, then you build. Everyone leaves with something they made.">
      <JsonLd data={{ "@graph": [crumbs(["Events", "/events"], ["Workshops", "/events/workshops"])] }} />
      <section><div className="wrap split"><h2>What to expect</h2><dl className="ways"><div><dt>Start from zero</dt><dd>You don’t need to know how to code. If a workshop needs something, its page says so.</dd></div><div><dt>Bring a laptop</dt><dd>You build along with us, step by step. Ask when you are stuck; someone will help.</dd></div><div><dt>Leave with proof</dt><dd>A finished piece of work, and a certificate for the workshop.</dd></div></dl></div></section>
      {shops.length > 0 && <section className="mist"><div className="wrap"><h2>Workshops we have taught</h2><Proof events={shops} /></div></section>}
      <section><div className="wrap is-slim n-two"><div><h2>Join the next one</h2><p>Dates go to our community first.</p><Go className="x-link" href="/events/upcoming">Explore upcoming events</Go></div><div><h2>Have one at your college</h2><p>Topics, what you arrange and how we plan it.</p><Go className="x-link" href="/services/campus">Discover campus workshops</Go></div></div></section>
    </Page>
  );
}
