import type { EventItem } from "./types";

/** Upcoming ones, nearest first. Past ones, newest first. */
export const upcomingOf = (all: EventItem[]) => all.filter((e) => e.status === "upcoming").sort((a, b) => (a.startsOn ?? "9").localeCompare(b.startsOn ?? "9"));
export const pastOf = (all: EventItem[]) => all.filter((e) => e.status === "past").sort((a, b) => (b.startsOn ?? "").localeCompare(a.startsOn ?? ""));
/** Workshops are our own events. Hackathons are the ones we partner on, and any of our own that says so. */
export const isHackathon = (e: EventItem) => e.kind === "partner" || /hackathon/i.test(`${e.title} ${e.format}`);
