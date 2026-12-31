import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EventPhoto from "@/components/EventPhoto";
import Page from "@/components/Page";
import { EventRows } from "@/components/site/EventRows";
import { getEvent, getEvents } from "@/lib/data";
import { photosOf } from "@/lib/photos";
import { recapOf } from "@/lib/recaps";

type Props = { params: Promise<{ id: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getEvents()).map((x) => ({ id: x.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEvent((await params).id);
  return e ? { title: e.title, description: e.summary } : {};
}

export default async function EventPage({ params }: Props) {
  const { id } = await params;
  const [e, all] = await Promise.all([getEvent(id), getEvents()]);
  if (!e) notFound();
  const photos = photosOf(e.id);
  const recap = e.status === "past" ? recapOf(e.id) : undefined;
  return (
    <Page title={e.title} lead={e.description || e.summary} action={e.link && <a href={e.link} className="x-btn" target="_blank" rel="noreferrer">{e.status === "upcoming" ? "Register" : "Open the event page"}</a>}>
      <section className="light">
        <div className="wrap">
          <dl className="x-facts">
            <div><dt>When</dt><dd>{e.dateLabel}</dd></div>
            <div><dt>Where</dt><dd>{e.location}</dd></div>
            <div><dt>Format</dt><dd>{e.format}</dd></div>
            <div><dt>Run by</dt><dd>{e.kind === "own" ? "Bellorzy" : recap?.host ?? "A partner, with Bellorzy as community partner"}</dd></div>
          </dl>
          {recap && <div className="x-recap"><h2>What happened</h2><dl className="ways">{recap.parts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div>}
          {e.posterUrl && <img className="x-poster" src={e.posterUrl} alt={`Poster for ${e.title}`} />}
          {photos.length > 0 && <div className="x-photos">{photos.map((p) => <EventPhoto key={p.name} photo={p} sizes="(max-width: 800px) 92vw, 680px" />)}</div>}
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>Other events</h2>
          <EventRows events={all.filter((x) => x.id !== e.id).slice(0, 3)} />
          <Link href="/events#host" className="x-link">Host one with us</Link>
        </div>
      </section>
    </Page>
  );
}
