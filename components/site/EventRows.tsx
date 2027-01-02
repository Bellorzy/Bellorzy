import Link from "next/link";
import type { EventItem } from "@/lib/types";

export function EventRows({ events }: { events: EventItem[] }) {
  return (
    <ul className="x-events">
      {events.map((e) => (
        <li key={e.id}>
          <Link href={`/events/${e.id}`}>
            <span className="x-date">{e.dateLabel}</span>
            <div><h3>{e.title}</h3><p>{e.summary}</p></div>
            <div className="x-place">{e.location}<small>{e.kind === "partner" ? "We were community partner" : "Organised by us"}</small></div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
