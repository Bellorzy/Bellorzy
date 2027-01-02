import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Rows from "@/components/Rows";
import { getEvents, getProjects, getStats } from "@/lib/data";
import { impactOf } from "@/lib/impact";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/company/impact", "Our impact", "Bellorzy in numbers, how we count them, what came out of our work, and what we don’t know yet.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function ImpactPage() {
  const [stats, events, projects] = await Promise.all([getStats(), getEvents(), getProjects()]), numbers = impactOf(stats, events, projects);
  return (
    <Page quiet title="Our impact" lead="Small numbers, and all of them real. Next to each one is how we count it.">
      <JsonLd data={{ "@graph": [crumbs(["Company", "/about"], ["Our impact", "/company/impact"])] }} />
      <section><div className="wrap"><dl className="n-numbers">{numbers.map((x) => <div key={x.name}><dt>{x.name}</dt><dd>{x.n}{x.more}</dd><dd>{x.how}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap is-close">
          <h2>What came out of it</h2>
          <Rows items={[
            { title: "Students put their own sites online", text: "At Artifact, people who started with an empty project ended with a public link.", note: "22 November 2026", href: "/events/artifact", go: "Read about Artifact" },
            { title: "More than 100 registrations", text: "For Corporate Glitch’26, through our community.", note: "21 November 2026", href: "/events/corporate-glitch-26", go: "Read about Corporate Glitch’26" },
            { title: "A fix from outside our team", text: "A developer we don’t work with corrected a bug in CodeOrbit, and it went into version 0.2.0.", note: "November 2026", href: "/labs/contributors", go: "Meet the contributors" },
          ]} />
        </div>
      </section>
      <section className="mist">
        <div className="wrap split">
          <div><h2>What we don’t know yet</h2><p className="lead">We would rather say it than guess.</p></div>
          <dl className="ways"><div><dt>How many people use CodeOrbit</dt><dd>It has no tracking, so we can’t count. We chose that on purpose.</dd></div><div><dt>How many people finished our workshops</dt><dd>We have no number we trust. We want to count it from the next one.</dd></div><div><dt>What happened to people afterwards</dt><dd>If we helped you get somewhere, <Go className="x-inline" href="/services/enquiry?type=general">tell us</Go>. We only publish it with your permission.</dd></div></dl>
        </div>
      </section>
    </Page>
  );
}
