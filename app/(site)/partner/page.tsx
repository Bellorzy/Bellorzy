import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { HostForm } from "@/components/site/HostForm";
import { getEvents } from "@/lib/data";
import { PARTNERS } from "@/lib/partners";
import { recapOf } from "@/lib/recaps";
import { crumbs, seo } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = seo("/partner", "Partner with us", "Bring a workshop to your campus, or bring students to your hackathon. Send Bellorzy an enquiry.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const WHY = [["You reach students who build", "People join Bellorzy to make things, not only to watch."], ["You deal with one team", "Our leaders are on the team page, with names and faces."], ["We say what we can’t do", "If we can’t help, or can’t promise a number, we tell you first."]];
const KINDS = [["Your hackathon or fest", "community-partnership", "We promote it and bring teams."], ["Your campus", "workshop", "We run a hands-on workshop for your students."], ["Your stage", "speaker-session", "We send a speaker, a judge or a mentor."], ["Your company", "general", "Tell us what you have in mind."]];

export default async function PartnerPage() {
  const events = await getEvents();
  const done = PARTNERS.flatMap((p) => { const e = events.find((x) => x.id === p.event && x.status === "past"); return e ? [{ p, e, did: recapOf(e.id)?.parts[0]?.[1] }] : []; }).sort((a, b) => (b.e.startsOn ?? "").localeCompare(a.e.startsOn ?? ""));
  return (
    <Page title="Partner with us" lead="You bring the event, the campus or the idea. We bring students who want to build." action={<a className="x-btn" href="#enquiry">Send an enquiry</a>}>
      <JsonLd data={{ "@graph": [crumbs(["Partner with us", "/partner"])] }} />
      <section><div className="wrap"><h2>Why work with us</h2><dl className="x-perks">{WHY.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap is-close">
          <h2>Where we can help</h2>
          <ul className="h-paths s-paths">{KINDS.map(([t, k, d]) => <li key={k}><Go href={`/partner?type=${k}#enquiry`}><h3>{t}</h3><p>{d}</p><span>Start here</span></Go></li>)}</ul>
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
      <section id="enquiry">
        <div className="wrap split">
          <div>
            <h2>Tell us about it</h2>
            <ol className="x-steps s-gap"><li><h3>You write</h3><p>Say what you need, in a few lines.</p></li><li><h3>We reply by email</h3><p>With questions, or a first plan.</p></li><li><h3>We agree the details</h3><p>Who does what, and the price if there is one.</p></li></ol>
            <p className="s-gap x-muted">Or write to <a className="x-inline" href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
          <HostForm />
        </div>
      </section>
    </Page>
  );
}
