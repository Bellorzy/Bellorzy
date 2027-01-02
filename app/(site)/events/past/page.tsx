import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { EventRows } from "@/components/site/EventRows";
import { getEvents } from "@/lib/data";
import { pastOf } from "@/lib/events";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/events/past", "Past events", "Every event Bellorzy has run or partnered on, with what happened at each.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function PastPage() {
  const past = pastOf(await getEvents()), years = [...new Set(past.map((e) => e.startsOn?.slice(0, 4) ?? "Earlier"))];
  return (
    <Page quiet title="Past events" lead="Everything we have run or helped with, newest first. Open one to read what happened.">
      <JsonLd data={{ "@graph": [crumbs(["Events", "/events"], ["Past events", "/events/past"])] }} />
      {years.map((y) => <section key={y}><div className="wrap n-year"><h2>{y}</h2><EventRows events={past.filter((e) => (e.startsOn?.slice(0, 4) ?? "Earlier") === y)} /></div></section>)}
      <section className="mist"><div className="wrap is-slim n-two"><div><h2>What came out of it</h2><p>The numbers, and how we count them.</p><Go className="x-link" href="/company/impact">Explore our impact</Go></div><div><h2>Our part in each</h2><p>What we did for the people we worked with.</p><Go className="x-link" href="/services/case-studies">See our previous work</Go></div></div></section>
    </Page>
  );
}
