import type { EventItem } from "./types";
import { COVERS, photosOf } from "./photos";

/** Company milestones that are not events. Events come from the database, so a new one joins the story by itself. */
export type Moment = { when: string; on: string; title: string; text: string; href?: string; pic?: string; alt?: string; tile?: boolean };
const MILESTONES: Moment[] = [
  { when: "2026", on: "2026-01-01", title: "Where it all began", text: "Let’s Cook starts, for students who want to build." },
  { when: "7 November 2026", on: "2026-11-07", title: "Our first open-source project", text: "CodeOrbit, a free study tracker for people learning to code.", href: "/products/codeorbit", pic: "/assets/projects/codeorbit-home-800.webp" },
  { when: "December 2026", on: "2026-12-15", title: "A new identity. A bigger vision.", text: "Let’s Cook becomes Bellorzy.", pic: "/submark.svg", tile: true },
];
/** Nicer words for some events on the Company page. Without them an event uses its own title and summary. */
const TOLD: Record<string, Partial<Moment>> = {
  origin: { title: "Origin, our first workshop", text: "How hackathons work, then an ideathon to try it." },
  "corporate-glitch-26": { title: "Our first hackathon partnership", text: "Community partner for Corporate Glitch’26, at Paytm in Noida.", pic: "/assets/events/corporate-glitch-26-paytm-800.webp", alt: "Seven of us in front of the Paytm sign" },
  artifact: { title: "Artifact, portfolios built live", text: "Students built their own websites and put them online." },
  "ravenx-2026": { text: "Community partner for Hack4Tech’s all-girls hackathon.", pic: "/assets/partners/hack4tech.webp", tile: true },
};
/** A small picture for an event: its drawn cover, its poster or its photo. */
export const eventPic = (e: Pick<EventItem, "id" | "posterUrl">) => TOLD[e.id]?.pic ?? COVERS[e.id] ?? e.posterUrl ?? (photosOf(e.id)[0] ? `/assets/events/${photosOf(e.id)[0].name}-800.webp` : undefined);
const long = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

export const timeline = (events: EventItem[]): Moment[] => [
  ...[...MILESTONES, ...events.filter((e) => e.status === "past" && e.startsOn).map((e): Moment => ({ when: long(e.startsOn!), on: e.startsOn!, title: e.title, text: e.summary, href: `/events/${e.id}`, pic: eventPic(e), ...TOLD[e.id] }))].sort((a, b) => a.on.localeCompare(b.on)),
  { when: "Next", on: "9", title: "The road ahead", text: "More services, more open source, then products of our own.", href: "/company/vision" },
];
