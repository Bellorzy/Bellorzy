import type { ProjectRow } from "./data";
import { pastOf } from "./events";
import type { EventItem, SiteStats } from "./types";

/** The numbers we can back up. To add one later, add a line. A number that is 0 is not shown. */
export const impactOf = (stats: SiteStats, events: EventItem[], projects: ProjectRow[]) => {
  const past = pastOf(events);
  return ([
    [stats.community, "Community member", "Community members", "+", "Our own count of the people in our community groups."],
    [past.filter((e) => e.kind === "own").length, "Workshop conducted", "Workshops conducted", "", "Our own past events, each with its own page."],
    [past.filter((e) => e.kind === "partner").length, "Hackathon partnership", "Hackathon partnerships", "", "Hackathons that named us their community partner."],
    [projects.filter((p) => p.official).length, "Live open-source application", "Live open-source applications", "", "Software we look after, with its code in public."],
  ] as [number, string, string, string, string][]).filter(([n]) => n > 0).map(([n, one, many, more, how]) => ({ n, name: n === 1 ? one : many, more, how }));
};
