import { SERVICE_ART } from "@/components/Art";
import Faq from "@/components/Faq";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Proof from "@/components/Proof";
import { getEvents } from "@/lib/data";
import { crumbs, seo } from "@/lib/seo";
import { SERVICES } from "@/lib/services";

export const metadata = seo("/services", "Technology services for campuses and events", "Campus workshops, event partnerships, speakers, judges and mentors for colleges, communities and event organisers in India.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const STEPS = [["Tell us what you need", "Use the form. Two minutes is enough."], ["We talk it through", "We ask questions, and say honestly if we are not the right people."], ["We agree the plan", "Who does what, when, and the price if there is one. Nothing starts before that."], ["We do it with you", "And we ask what to do better next time."]];
const FAQ: [string, string][] = [
  ["How much does it cost?", "We don’t have fixed prices. Tell us what you need, and the team will send you a quotation."],
  ["Do you work outside India?", "Not yet. Our work so far has been online and in India."],
  ["Do you build websites or apps for clients?", "Not today. We build our own open-source software in Labs."],
  ["Who will we work with?", "Students. Bellorzy is led by the Foundry, and you can see everyone on the team page."],
];

export default async function ServicesPage() {
  const past = (await getEvents()).filter((e) => e.status === "past").sort((a, b) => (b.startsOn ?? "").localeCompare(a.startsOn ?? ""));
  return (
    <Page title="Services" lead="We help colleges, communities and event organisers create practical technology experiences." action={<Go className="x-btn" href="/services/enquiry">Request a quotation</Go>}>
      <JsonLd data={{ "@graph": [crumbs(["Services", "/services"])] }} />
      <section aria-labelledby="what">
        <div className="wrap">
          <h2 id="what">What we can do for you</h2>
          <ul className="s-list">
            {SERVICES.map((s) => {
              const Art = SERVICE_ART[s.art];
              return (
                <li key={s.slug}>
                  <div className={`h-pair-art ${["partnership", "mentor"].includes(s.art) ? "is-warm" : ""}`}><Art /></div>
                  <div>
                    <p className="h-tag">For {s.who[0].toLowerCase() + s.who.slice(1)}</p>
                    <h3>{s.name}</h3>
                    <p>{s.lead}</p>
                    <ul>{s.gain.map((g) => <li key={g}>{g}</li>)}</ul>
                    <p><Go className="x-link" href={`/services/${s.slug}`}>Discover {s.name[0].toLowerCase() + s.name.slice(1)}</Go></p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="mist">
        <div className="wrap split"><h2>How we work</h2><ol className="x-steps">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></div>
      </section>
      <section>
        <div className="wrap"><h2>What we have done so far</h2><Proof events={past.slice(0, 3)} /><Go className="x-link" href="/services/case-studies">See our previous work</Go></div>
      </section>
      <section className="mist">
        <div className="wrap split">
          <div><h2>Before you write</h2><Go className="x-btn s-cta" href="/services/enquiry">Request a quotation</Go></div>
          <Faq items={FAQ} />
        </div>
      </section>
    </Page>
  );
}
