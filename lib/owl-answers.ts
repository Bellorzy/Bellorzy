import { site } from "./site";
import { SOCIAL } from "./social";
import { showcaseOf } from "./showcase";

/** What the owl on the Company page can say. Plain text and links only: nothing typed by a visitor is ever run. */
export type Line = string | { label: string; text: string } | { go: string; href: string };
export type OwlFacts = {
  members: number;
  events: { when: string; title: string; where: string; own: boolean; past: boolean }[];
  team: { name: string; role: string }[];
  values: string[];
};

const GROUPS: [string, string[]][] = [
  ["About us", ["about", "bellorzy", "story", "owl", "values"]],
  ["People", ["founder", "foundry", "team", "mentors"]],
  ["What we do", ["events", "workshops", "services", "labs", "codeorbit", "projects", "articles"]],
  ["What comes next", ["vision", "future"]],
  ["Get involved", ["join", "ambassador", "partner", "contact", "github"]],
  ["This box", ["help", "clear"]],
];
export const COMMANDS = GROUPS.flatMap(([, words]) => words);

/** Questions in ordinary words. The first match wins, so the more exact ones come first. */
const ALIASES: [RegExp, string][] = [
  [/ambassador|chapter|my (college|campus)/, "ambassador"],
  [/founder|who (started|founded|made|created)/, "founder"],
  [/foundry|who (runs|leads|manages)|leaders/, "foundry"],
  [/code ?orbit|study tracker/, "codeorbit"],
  [/\bjoin|whatsapp|become a member/, "join"],
  [/git ?hub|source code|repo/, "github"],
  [/contact|e ?mail|reach you|talk to/, "contact"],
  [/partner|sponsor|collaborat/, "partner"],
  [/mentor|feedback/, "mentors"],
  [/workshop/, "workshops"],
  [/article|blog|write for/, "articles"],
  [/project/, "projects"],
  [/event|hackathon/, "events"],
  [/service|hire/, "services"],
  [/\blabs?\b/, "labs"],
  [/future|road ?map|what.*next/, "future"],
  [/vision|mission|ambition|goal/, "vision"],
  [/story|history|let ?s cook|how.*(start|begin|began)/, "story"],
  [/values|believe|principle/, "values"],
  [/\bowl|logo|tagline|unseen/, "owl"],
  [/\bteam\b|who are you/, "team"],
  [/about/, "about"],
  [/bellorzy/, "bellorzy"],
  [/help|command|what can (you|i)/, "help"],
];

/** One slip of the finger away: "foundary", "evnts". */
const near = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  let i = 0, j = a.length - 1, k = b.length - 1;
  while (i < a.length && a[i] === b[i]) i++;
  while (j >= i && k >= i && a[j] === b[k]) { j--; k--; }
  return j - i < 1 && k - i < 1 || (j - i === 1 && k - i === 1 && a[i] === b[j] && a[j] === b[i]);
};

/** The command someone meant, or null. */
export function understand(raw: string): string | null {
  const q = raw.toLowerCase().replace(/[’']/g, " ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  if (COMMANDS.includes(q) || q === "hoot") return q;
  return ALIASES.find(([re]) => re.test(q))?.[1] ?? COMMANDS.find((c) => near(q, c)) ?? null;
}

export function answer(command: string | null, typed: string, f: OwlFacts): Line[] {
  const line = (e: OwlFacts["events"][number]): Line => ({ label: e.when, text: `${e.title}, ${e.where}` });
  const orbit = showcaseOf("codeorbit")!;
  const founder = f.team.find((m) => /founder/i.test(m.role));
  switch (command) {
    case "help": return GROUPS.map(([label, words]) => ({ label, text: words.join(", ") }));
    case "about": return ["Bellorzy is a student-founded technology organisation. We run workshops, partner with hackathons and build open-source software.", `${f.members}+ people are in our community so far.`, { go: "Read our story", href: "/about#story" }];
    case "bellorzy": return ["Bellorzy stands for curiosity, and for building things of your own. It is the name we chose when Let’s Cook grew beyond events.", "It is a name, not a word from a dictionary.", { go: "Why Bellorzy?", href: "/about#why-bellorzy" }];
    case "story": return ["We began in 2026 as Let’s Cook, a community for students who wanted to build. We ran workshops, partnered with hackathons and released CodeOrbit. In December 2026, Let’s Cook became Bellorzy.", { go: "See every milestone", href: "/about#story" }];
    case "owl": return ["The owl stands for curiosity, intelligence and noticing what others overlook.", "That is also our tagline: See the Unseen."];
    case "values": return [...f.values.map((v, i) => `${i + 1}. ${v}`), { go: "What each one means", href: "/about#values" }];
    case "founder": return founder ? [`${founder.name}, ${founder.role}.`, "He started Let’s Cook in 2026. It is now Bellorzy.", { go: "Meet the team", href: "/team" }] : [{ go: "Meet the team", href: "/team" }];
    case "foundry": return ["The Foundry is our leadership team. It looks after Bellorzy’s direction, strategy and operations.", ...f.team.map((m) => ({ label: m.name, text: m.role })), { go: "Meet the team", href: "/team" }];
    case "team": return [...f.team.map((m) => ({ label: m.name, text: m.role })), { go: "Meet the team", href: "/team" }];
    case "mentors": return ["We do not run a full mentorship programme yet.", "What we do today: after a hackathon, teams can ask us for feedback, wherever they finished.", { go: "Ask for feedback", href: `mailto:${site.email}` }];
    case "events": return [...f.events.map(line), { go: "All events", href: "/events" }];
    case "workshops": return [...f.events.filter((e) => e.own).map(line), "Our workshops are beginner-first and hands-on.", { go: "Host one with us", href: "/events#host" }];
    case "services": return ["Open now: campus workshops, hackathon community partnerships, speaker sessions, and judges or mentors for your event.", "Still being worked out: technology services and products of our own.", { go: "Tell us what you need", href: "/events#host" }];
    case "labs": return ["Bellorzy Labs is where our members build software in the open. CodeOrbit is the first project.", { go: "See Labs projects", href: "/labs" }];
    case "codeorbit": return [orbit.about, { go: "Open CodeOrbit", href: orbit.live }, { go: "See the code", href: "https://github.com/Bellorzy/CodeOrbit" }];
    case "projects": return ["Projects made by us and by people in our community.", { go: "Open the gallery", href: "/projects" }];
    case "articles": return ["Technical guides, project write-ups and stories from our community. Anyone can write one.", { go: "Read articles", href: "/articles" }];
    case "vision": return ["We want to grow from a student-founded community in India into a global technology company. We are not there yet.", "Whatever we become, we want to keep creating opportunities for the people who started with us.", { go: "Explore our vision", href: "/#going" }];
    case "future": return ["Community first, then services, then Labs, then products of our own.", { go: "See where we are going", href: "/#going" }];
    case "join": return ["Our community is on WhatsApp, and it is free.", { go: "Join on WhatsApp", href: site.actionHref }, { go: "Join the team that runs it", href: "/team#join" }];
    case "ambassador": return ["Ambassadors start a Bellorzy chapter at their own college. Any student in India can apply, from any year or branch. It is a volunteer role, about two to four hours a week.", { go: "Become an ambassador", href: "/ambassador" }];
    case "partner": return ["Running a hackathon or an event? We tell our community about it and help bring teams to you.", { go: "Send us the details", href: "/events#host" }];
    case "contact": return ["A person from the team reads every email.", { go: site.email, href: `mailto:${site.email}` }];
    case "github": { const gh = SOCIAL.find((s) => s.k === "github")!; return ["All our open-source work is here:", { go: "github.com/Bellorzy", href: gh.u }]; }
    case "hoot": return ["Hoot."];
    default: return [`The owl does not know “${typed}” yet.`, "Try story, codeorbit or join, or type help to see everything."];
  }
}
