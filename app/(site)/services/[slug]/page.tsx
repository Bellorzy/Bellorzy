import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICE_ART } from "@/components/Art";
import Faq from "@/components/Faq";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Proof from "@/components/Proof";
import { HostForm } from "@/components/site/HostForm";
import { getEvents } from "@/lib/data";
import { crumbs, seo } from "@/lib/seo";
import { SERVICES, serviceOf } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = serviceOf((await params).slug);
  return s ? seo(`/services/${s.slug}`, s.name, `${s.short} For ${s.who[0].toLowerCase()}${s.who.slice(1)}.`) : {};
}

export default async function ServicePage({ params }: Props) {
  const s = serviceOf((await params).slug);
  if (!s) notFound();
  const all = await getEvents(), proof = s.proof.flatMap((id) => all.find((e) => e.id === id && e.status === "past") ?? []);
  const Art = SERVICE_ART[s.art];
  return (
    <Page quiet title={s.name} lead={s.lead} action={<a className="x-btn" href="#enquiry">{s.ask}</a>}>
      <JsonLd data={{ "@graph": [crumbs(["Services", "/services"], [s.name, `/services/${s.slug}`])] }} />
      <section>
        <div className="wrap split is-even">
          <div className={`h-pair-art ${["partnership", "mentor"].includes(s.art) ? "is-warm" : ""}`}><Art /></div>
          <div>
            <h2>What we bring</h2>
            <dl className="ways s-gap">{s.bring.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          </div>
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <dl className="x-facts">{[["For", s.who] as [string, string], ...s.facts].map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
      {s.more?.map((m) => (
        <section key={m.title}><div className="wrap is-close"><h2>{m.title}</h2><dl className="x-perks">{m.items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      ))}
      <section>
        <div className="wrap is-close split">
          <div><h2>What people leave with</h2><ul className="s-ticks">{s.gain.map((g) => <li key={g}>{g}</li>)}</ul></div>
          <ol className="x-steps">{s.steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>
      {proof.length > 0 && <section><div className="wrap is-close"><h2>Where we have done it</h2><Proof events={proof} /></div></section>}
      <section className="mist" id="enquiry">
        <div className="wrap split">
          <div><h2>{s.ask}</h2><Faq items={s.faq} /></div>
          <HostForm kind={s.kind} />
        </div>
      </section>
      <section><div className="wrap is-slim s-others"><p>Need something else?</p>{SERVICES.filter((o) => o !== s).map((o) => <Go key={o.slug} className="x-link" href={`/services/${o.slug}`}>{o.name}</Go>)}</div></section>
    </Page>
  );
}
