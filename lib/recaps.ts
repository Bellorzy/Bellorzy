/** What happened at each past event, in our own words. Keep to things we can show or back up. */
export type Recap = { host?: string; parts: [string, string][] };

const RECAPS: Record<string, Recap> = {
  origin: {
    parts: [
      ["What we taught", "How a hackathon works from start to finish: picking a problem, cutting it down to something a team can finish, building a demo and pitching it."],
      ["Idea Collision", "A five-minute exercise for finding ideas. Take a real problem, then combine it with something that has nothing to do with it. Late assignments plus food delivery apps became live assignment tracking: assigned, in progress, submitted, graded."],
      ["The ideathon", "Then teams tried it for real: find an idea, shape it and pitch it."],
    ],
  },
  artifact: {
    parts: [
      ["What we built", "A personal portfolio site, made live on screen from an empty project. No templates."],
      ["Putting it online", "The last part took the site from a laptop to a public link in four steps: push the code to GitHub, import it, deploy it and share it."],
    ],
  },
  "corporate-glitch-26": {
    host: "Builders Hub, with Bellorzy as community partner",
    parts: [
      ["What we did", "We told our community about the hackathon and brought teams to it. More than 100 registrations came through us."],
      ["On the day", "Our members were at the venue in Noida to help teams, and one of our own teams competed."],
    ],
  },
  "ravenx-2026": {
    host: "Hack4Tech, with Bellorzy as community partner",
    parts: [["What we did", "We were the community partner, under a signed agreement. We told our community about the event."], ["The event", "An all-girls hackathon at GLA University. Hack4Tech planned it and ran it."]],
  },
};

export const recapOf = (eventId: string): Recap | undefined => RECAPS[eventId];
