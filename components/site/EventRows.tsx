import Link from "next/link";
import type { EventItem } from "@/lib/types";

export function EventRows({ events }: { events: EventItem[] }) {
  return (
    <ul className="x-events">
      {events.map((e) => (
        <li key={e.id}>
          <Link href={`/events/${e.id}`}>
            <span className="x-date">{e.dateLabel}</span>
            <span><h3>{e.title}</h3><p>{e.summary}</p></span>
            <span className="x-place">{e.location}{e.kind === "partner" && <small>We were community partner</small>}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
