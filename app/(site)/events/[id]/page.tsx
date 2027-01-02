import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EventPhoto from "@/components/EventPhoto";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { EventRows } from "@/components/site/EventRows";
import { getEvent, getEvents } from "@/lib/data";
import { photosOf } from "@/lib/photos";
import { lastDay } from "@/lib/event-time";
import { recapOf } from "@/lib/recaps";
import { abs, crumbs, seo } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getEvents()).map((x) => ({ id: x.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEvent((await params).id);
  return e ? seo(`/events/${e.id}`, `${e.title}, ${e.dateLabel}`, e.summary) : {};
}

export default async function EventPage({ params }: Props) {
  const { id } = await params;
  const [e, all] = await Promise.all([getEvent(id), getEvents()]);
  if (!e) notFound();
  const photos = photosOf(e.id);
  const recap = e.status === "past" ? recapOf(e.id) : undefined;
  const own = e.kind === "own", online = /online/i.test(e.location), host = own ? "Bellorzy" : recap?.host?.split(",")[0];
  // The newest others first. An event that is still to come goes on top.
  const others = all.filter((x) => x.id !== e.id).sort((a, b) => (b.startsOn ?? "9").localeCompare(a.startsOn ?? "9")).slice(0, 3);
  return (
    <Page title={e.title} lead={e.description || e.summary} action={e.link ? <a href={e.link} className="x-btn" target="_blank" rel="noreferrer">{e.status === "upcoming" ? "Register" : "Open the event page"}</a> : e.status === "upcoming" && <Go className="x-btn" href="/join">Get told when registration opens</Go>}>
      <JsonLd data={{ "@graph": [
        crumbs(["Events", "/events"], [e.title, `/events/${e.id}`]),
        ...(e.startsOn ? [{
          "@type": "Event", name: e.title, description: e.summary, url: abs(`/events/${e.id}`), startDate: e.startsOn, endDate: lastDay(e.dateLabel, e.startsOn), eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: `https://schema.org/${online ? "Online" : "Offline"}EventAttendanceMode`,
          location: online ? { "@type": "VirtualLocation", url: abs(`/events/${e.id}`) } : { "@type": "Place", name: e.location.replace(/, by .*/, ""), address: { "@type": "PostalAddress", addressCountry: "IN" } },
          ...(host && { organizer: { "@type": "Organization", name: host } }), ...(photos[0] && { image: abs(`/assets/events/${photos[0].name}-800.webp`) }),
        }] : []),
      ] }} />
      <section className="light">
        <div className="wrap">
          <dl className="x-facts">
            <div><dt>When</dt><dd>{e.dateLabel}</dd></div>
            <div><dt>Where</dt><dd>{e.location}</dd></div>
            {e.format && <div><dt>Format</dt><dd>{e.format}</dd></div>}
            <div><dt>Organised by</dt><dd>{host ?? "A partner"}</dd></div>
            <div><dt>Our role</dt><dd>{own ? "Organiser" : "Community partner"}</dd></div>
            {e.status === "upcoming" && <div><dt>Registration</dt><dd>{e.link ? "Open" : "Not open yet"}</dd></div>}
          </dl>
          {recap && <div className="x-recap"><h2>What happened</h2><dl className="ways">{recap.parts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div>}
          {e.posterUrl && <img className="x-poster" src={e.posterUrl} alt={`Poster for ${e.title}`} />}
          {photos.length > 0 && <div className="x-photos">{photos.map((p) => <EventPhoto key={p.name} photo={p} sizes="(max-width: 800px) 92vw, 680px" />)}</div>}
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>Other events</h2>
          <EventRows events={others} />
          <Go href="/events" className="x-link">All events</Go>
        </div>
      </section>
      <section>
        <div className="wrap is-slim s-end">
          <h2>{own ? "Want this at your college?" : "Running an event of your own?"}</h2>
          <Go className="x-btn" href={own ? "/services/campus" : "/services/partners"}>{own ? "Plan a workshop" : "Discuss a partnership"}</Go>
        </div>
      </section>
    </Page>
  );
}
