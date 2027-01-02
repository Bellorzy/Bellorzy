import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Rows from "@/components/Rows";
import { getEvents } from "@/lib/data";
import { PARTNERS } from "@/lib/partners";
import { recapOf } from "@/lib/recaps";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/partner", "Partner with us", "Bring a workshop to your campus, or bring students to your hackathon. Send Bellorzy an enquiry.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const WHY = [["You reach students who build", "People join Bellorzy to make things, not only to watch."], ["You deal with one team", "Our leaders are on the team page, with names and faces."], ["We say what we can’t do", "If we can’t help, or can’t promise a number, we tell you first."]];
const KINDS = [
  { title: "You run a hackathon or fest", text: "We tell our community, bring teams and help them on the day.", href: "/services/partners", go: "Discover event partnerships" },
  { title: "You teach at a college", text: "We run a hands-on workshop for your students.", href: "/services/campus", go: "Discover campus workshops" },
  { title: "You have a stage", text: "We send a speaker, a judge or a mentor.", href: "/services/speakers", go: "Discover speaker sessions" },
  { title: "You are a company", text: "Tell us what you would like students to learn, build or hear about.", href: "/services/enquiry?type=general", go: "Tell us your idea" },
];

export default async function PartnerPage() {
  const events = await getEvents();
  const done = PARTNERS.flatMap((p) => { const e = events.find((x) => x.id === p.event && x.status === "past"); return e ? [{ p, e, did: recapOf(e.id)?.parts[0]?.[1] }] : []; }).sort((a, b) => (b.e.startsOn ?? "").localeCompare(a.e.startsOn ?? ""));
  return (
    <Page quiet title="Partner with Bellorzy" lead="You bring the event, the campus or the idea. We bring students who want to build." action={<Go className="x-btn" href="/services/enquiry?type=community-partnership">Start a partnership</Go>}>
      <JsonLd data={{ "@graph": [crumbs(["Partner with us", "/partner"])] }} />
      <section><div className="wrap"><h2>Why work with us</h2><dl className="x-perks">{WHY.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap is-close">
          <h2>Where we can work together</h2>
          <Rows items={KINDS} />
        </div>
      </section>
      {done.length > 0 && (
        <section className="mist">
          <div className="wrap">
            <h2>Who we have worked with</h2>
            <ul className="s-partners">
              {done.map(({ p, e, did }) => (
                <li key={p.name}>
                  <div><img src={`/assets/partners/${p.file}.webp`} alt={p.name} width={p.width} height={p.height} loading="lazy" /></div>
                  <div><h3>{e.title}</h3><p>{p.was}</p>{did && <p>{did}</p>}<Go className="x-link" href={`/events/${e.id}`}>Read the recap</Go></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section>
        <div className="wrap split">
          <h2>What we ask from a partner</h2>
          <dl className="ways"><div><dt>Clear facts</dt><dd>Rules, dates and fees that a student can check.</dd></div><div><dt>Fair credit</dt><dd>Our name and logo used as we send them, and our role described as it is.</dd></div><div><dt>A safe event</dt><dd>Students treated well. <Go className="x-inline" href="/guidelines">Our guidelines</Go> apply to our members everywhere.</dd></div></dl>
        </div>
      </section>
    </Page>
  );
}
