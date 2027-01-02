import EventPhoto from "@/components/EventPhoto";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { getEvents } from "@/lib/data";
import { pastOf } from "@/lib/events";
import { PARTNERS } from "@/lib/partners";
import { COVERS, photosOf } from "@/lib/photos";
import { recapOf } from "@/lib/recaps";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/services/case-studies", "Previous work", "What Bellorzy did at each workshop and hackathon, for whom, and what came out of it.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function CaseStudiesPage() {
  // Partner work first: it is what a client wants to read.
  const done = pastOf(await getEvents()).filter((e) => recapOf(e.id)).sort((a, b) => Number(b.kind === "partner") - Number(a.kind === "partner"));
  return (
    <Page quiet title="Previous work" lead="What we were asked to do, and what we did. Only things we can show.">
      <JsonLd data={{ "@graph": [crumbs(["Services", "/services"], ["Previous work", "/services/case-studies"])] }} />
      <section>
        <div className="wrap">
          <ul className="n-cases">
            {done.map((e) => {
              const photo = photosOf(e.id)[0], logo = PARTNERS.find((p) => p.event === e.id);
              return (
                <li key={e.id}>
                  <div className="n-case-pic">{photo && !photo.small ? <EventPhoto photo={photo} sizes="(max-width: 760px) 92vw, 560px" /> : COVERS[e.id] ? <img src={COVERS[e.id]} alt="" width={1600} height={900} loading="lazy" /> : logo && <img className="is-logo" src={`/assets/partners/${logo.file}.webp`} alt={logo.name} width={logo.width} height={logo.height} loading="lazy" />}</div>
                  <div>
                    <h2>{e.title}</h2>
                    <p className="x-muted">{e.kind === "own" ? "Our own workshop" : `Community partner, for ${logo?.name ?? "the organiser"}`}. {e.dateLabel}, {e.location}</p>
                    <dl className="ways">{recapOf(e.id)!.parts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
                    <Go className="x-link" href={`/events/${e.id}`}>Read about {e.title}</Go>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="mist"><div className="wrap is-slim s-end"><h2>Yours could be next</h2><Go className="x-btn" href="/services/enquiry">Request a quotation</Go></div></section>
    </Page>
  );
}
