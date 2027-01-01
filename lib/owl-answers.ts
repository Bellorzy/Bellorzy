import type { Taught } from "./owl-lessons";
import { showcaseOf } from "./showcase";
import { site } from "./site";
import { SOCIAL } from "./social";

/** What the owl says about each topic. Plain text, links and pictures only: nothing typed by a visitor is ever run. */
export type Pic = { src: string; name: string; href?: string; at?: string };
export type Answer = { say: string[]; go?: { text: string; href: string }[]; pics?: Pic[]; faces?: boolean; topics?: boolean };
export type OwlFacts = {
  members: number;
  events: { when: string; title: string; href: string; pic: string; own: boolean }[];
  team: { name: string; role: string; photo: string | null; at?: string }[];
  values: string[];
  lessons: number;
};

export function answerTo(topic: string, f: OwlFacts, taught: Taught[]): Answer {
  const mine = taught.find((t) => `t${t.id}` === topic);
  if (mine) return { say: [mine.answer], go: mine.link ? [{ text: "Read more", href: mine.link }] : undefined };
  const faces = (people: OwlFacts["team"]): Pic[] => people.filter((m) => m.photo).map((m) => ({ src: m.photo!, name: m.name, at: m.at }));
  const shots = (events: OwlFacts["events"]): Pic[] => events.map((e) => ({ src: e.pic, name: `${e.title}, ${e.when}`, href: e.href }));
  const founder = f.team.filter((m) => /founder/i.test(m.role));
  const orbit = showcaseOf("codeorbit")!;
  switch (topic) {
    case "help": return { say: ["Ask me about any of these."], topics: true };
    case "about": return { say: ["We run workshops, partner with hackathons and build open-source software.", `${f.members}+ people are with us so far.`], go: [{ text: "See what we do", href: "/about" }] };
    case "bellorzy": return { say: ["It is a name we made our own, not a word from a dictionary.", "We chose it when Let’s Cook grew beyond events."], go: [{ text: "Why Bellorzy?", href: "/about#why-bellorzy" }] };
    case "story": return { say: ["We began in 2026 as Let’s Cook.", "That December, we became Bellorzy."], go: [{ text: "Walk through our story", href: "/about#story" }] };
    case "owl": return { say: ["I stand for curiosity, and for noticing what others miss.", "That is also our tagline: See the Unseen."] };
    case "values": return { say: [`${f.values.join(". ")}.`], go: [{ text: "What each one means", href: "/about#values" }] };
    case "founder": return { say: [founder[0] ? `${founder[0].name}, ${founder[0].role}.` : "Meet our founder on the team page.", "He started Let’s Cook in 2026. It is now Bellorzy."], pics: faces(founder), faces: true, go: [{ text: "Meet the team", href: "/team" }] };
    case "foundry": { const ceo = f.team.find((m) => /executive officer/i.test(m.role)); return { say: ["The Foundry leads Bellorzy. It has seven people.", ceo ? `${ceo.name} is our CEO.` : ""].filter(Boolean), pics: faces(f.team), faces: true, go: [{ text: "See who does what", href: "/team" }] }; }
    case "team": return { say: ["These seven lead Bellorzy, with more students working beside them."], pics: faces(f.team), faces: true, go: [{ text: "Meet the team", href: "/team" }] };
    case "mentors": return { say: ["After a hackathon, send us your project and we will give you feedback, wherever you finished.", "We do not have a full mentorship programme yet."], go: [{ text: "Ask for feedback", href: `mailto:${site.email}` }] };
    case "events": return { say: [`${f.events.length} events so far.`], pics: shots(f.events), go: [{ text: "All events", href: "/events" }] };
    case "workshops": return { say: ["Hands-on, and made for beginners."], pics: shots(f.events.filter((e) => e.own)), go: [{ text: "Host one with us", href: "/events#host" }] };
    case "services": return { say: ["Open now: campus workshops, hackathon partnerships, speakers and judges.", "Technology services are still being worked out."], go: [{ text: "Tell us what you need", href: "/events#host" }] };
    case "labs": return { say: ["Labs is where we build software in the open. CodeOrbit came first."], go: [{ text: "See Labs projects", href: "/labs" }] };
    case "codeorbit": return { say: [orbit.about], pics: [{ src: "/assets/projects/codeorbit-800.webp", name: "CodeOrbit", href: "/projects/codeorbit" }], go: [{ text: "Open CodeOrbit", href: orbit.live }] };
    case "projects": return { say: ["Yes, you can show your project here. Log in, add it, and we will take a look."], go: [{ text: "Open the gallery", href: "/projects" }] };
    case "articles": return { say: ["Guides and stories by students. You can write one too."], go: [{ text: "Read articles", href: "/articles" }] };
    case "vision": return { say: ["To grow from a student community in India into a global technology company.", "We are not there yet."], go: [{ text: "Explore our vision", href: "/#going" }] };
    case "future": return { say: ["Community first. Then services, then Labs, then products of our own."], go: [{ text: "See where we are going", href: "/#going" }] };
    case "join": return { say: ["Come in. Our community is on WhatsApp, and it is free."], go: [{ text: "Join on WhatsApp", href: site.actionHref }, { text: "Join the team", href: "/team#join" }] };
    case "ambassador": return { say: ["Start a Bellorzy chapter at your college. Any year, any branch.", "It is volunteer work, about two to four hours a week."], go: [{ text: "Become an ambassador", href: "/ambassador" }] };
    case "partner": return { say: ["Running a hackathon? We tell our community and help bring teams to you."], go: [{ text: "Send us the details", href: "/events#host" }] };
    case "contact": return { say: ["A person from the team reads every email."], go: [{ text: site.email, href: `mailto:${site.email}` }] };
    case "github": return { say: ["All our open-source work is public. Pick an issue and send a pull request."], go: [{ text: "Open our GitHub", href: SOCIAL.find((s) => s.k === "github")!.u }] };
    case "free": return { say: ["Joining the community is free.", "If an event ever has a fee, its page will say so."], go: [{ text: "Join on WhatsApp", href: site.actionHref }] };
    case "beginner": return { say: ["Yes, come as you are. Our workshops start from the basics."], go: [{ text: "See our workshops", href: "/events" }] };
    case "campus": return { say: ["Students from any college in India can join, from any year or branch."], go: [{ text: "Join on WhatsApp", href: site.actionHref }] };
    case "trained": return { say: [`I am a small model. I learned ${f.lessons} example questions just now, in your browser.`, "I only know Bellorzy. What you type stays on your device, unless you send it to the team."] };
    case "hello": return { say: ["Hello. What would you like to know?"] };
    case "thanks": return { say: ["Any time. Hoot."] };
    default: return { say: ["I do not know that one yet."] };
  }
}
