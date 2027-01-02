import EventPhoto from "./EventPhoto";
import Go from "./Go";
import { COVERS, photosOf } from "@/lib/photos";
import type { EventItem } from "@/lib/types";

/** Events as cards, with what we really did at each one. */
export default function Proof({ events }: { events: EventItem[] }) {
  return (
    <ul className="h-cards">
      {events.map((e) => {
        const photo = photosOf(e.id).at(-1);
        return (
          <li key={e.id}>
            <Go href={`/events/${e.id}`}>
              <div className="h-card-pic">{COVERS[e.id] ? <img src={COVERS[e.id]} alt="" width={1600} height={900} loading="lazy" /> : photo ? <EventPhoto photo={photo} sizes="(max-width: 760px) 92vw, 370px" /> : e.posterUrl ? <img src={e.posterUrl} alt="" loading="lazy" /> : LOGOS[e.id] && <img className="is-logo" src={LOGOS[e.id]} alt="" loading="lazy" />}</div>
              <h3>{e.title}</h3>
              <p>{e.summary}</p>
              <small>{e.kind === "own" ? "Organised by us" : "Community partner"}, {e.dateLabel}</small>
              <span>Read the recap</span>
            </Go>
          </li>
        );
      })}
    </ul>
  );
}
/** The organiser's logo, for a partner event we have no photo of. */
const LOGOS: Record<string, string> = { "ravenx-2026": "/assets/partners/hack4tech.webp" };
