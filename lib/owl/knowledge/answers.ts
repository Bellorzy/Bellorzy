import { profilesOf } from "@/lib/people";
import { recapOf } from "@/lib/recaps";
import { showcaseOf } from "@/lib/showcase";
import { site } from "@/lib/site";
import { SOCIAL } from "@/lib/social";
import { ROLES } from "@/lib/roles";
import type { Taught } from "../book";
import type { Lang } from "../engine/text";
import { holderOf } from "../engine/names";
import { EXAM } from "./results";
import { GROUP_OF, LABELS, type Group } from "./topics";

/**
 * What the owl says. Facts about events, people and numbers come from the live site (`OwlFacts`), so they are never written twice.
 * Everything else here must be something we can show or back up. If we have not decided it, the answer says so.
 */
export type Pic = { src: string; name: string; href?: string; at?: string };
export type Link = { text: string; href: string };
export type Answer = { say: string[]; more?: string[]; go?: Link[]; pics?: Pic[]; faces?: boolean; next?: string[]; options?: [string, string][] };
export type OwlEvent = { id: string; title: string; when: string; where: string; about: string; upcoming: boolean; own: boolean; link: string | null; pic: string };
export type OwlPerson = { id: string; name: string; role: string; photo: string | null; at?: string };
export type OwlFacts = { members: number; events: OwlEvent[]; team: OwlPerson[]; values: string[]; articles: number; projects: number };
export type Asked = { topic: string; event?: string; person?: string; role?: string };
export type Size = { lessons: number; topics: number };

const WHATSAPP: Link = { text: "Join on WhatsApp", href: site.actionHref }, HOST: Link = { text: "See our services", href: "/services" }, MAIL: Link = { text: site.email, href: `mailto:${site.email}` };
const TEAM: Link = { text: "Meet the team", href: "/team" }, EVENTS: Link = { text: "All events", href: "/events" };
const social = (k: string) => SOCIAL.find((s) => s.k === k)!.u;

/** How each topic is asked, for the buttons under an answer. */
export const ASK: Record<string, string> = {
  about: "What does Bellorzy do?", name: "What does Bellorzy mean?", owl: "Why an owl?", tagline: "What is See the Unseen?", values: "What do you believe in?", story: "How did it start?", letscook: "What was Let’s Cook?", founder: "Who is the founder?", foundry: "Meet the Foundry", team: "Show me the team",
  join: "How can I join?", free: "Is joining free?", beginner: "Can beginners join?", campus: "Can any college join?", nontech: "What if I don’t code?", benefits: "What do I get?", next_event: "When is the next event?", past_events: "What have you done so far?", last_event: "What was your last event?", register: "How do I register?", certificate: "Do I get a certificate?", solo: "Can I come without a team?",
  services: "What services do you offer?", host: "Can you come to my college?", price: "How much does a workshop cost?", workshop_topics: "Which topics do you teach?", workshops: "What are your workshops like?", speaker: "Can you send a speaker?", tech: "Do you build software for clients?", mentors: "Can I get feedback on a project?", labs: "What is Labs?", products: "Do you have a product?", codeorbit: "What is CodeOrbit?", orbit_free: "Is CodeOrbit free?", stack: "What is it built with?", orbit_who: "Who made CodeOrbit?", contribute: "How can I contribute?", github: "Where is your GitHub?",
  projects: "Show me student projects", submit: "Can I add my project?", pairs: "Can I build with someone?", articles: "What can I read?", write: "Can I write an article?", review: "How does review work?", team_join: "How do I join the team?", skills: "Which roles are there?", ambassador: "How do I become an ambassador?", amb_work: "What does an ambassador do?", amb_perks: "What do ambassadors get?", jobs: "Do you offer internships?", partner: "Can we partner on a hackathon?", company: "Can my company work with you?", partners_list: "Who have you worked with?",
  vision: "What is your vision?", future: "What comes next?", owl_work: "How do you work?", owl_privacy: "Do you save my questions?", owl_limits: "What can I ask you?", contact: "How do I contact a person?", report: "How do I report something?", rules: "What are the guidelines?",
};
/** What people usually want to know next. Anything asked in the last few questions is left out. */
const NEXT: Record<string, string> = {
  about: "join next_event founder", name: "owl letscook tagline", owl: "tagline name values", tagline: "owl values vision", values: "about vision join", colours: "owl tagline", legal: "vision about contact", size: "join benefits past_events", place: "campus join ambassador", story: "letscook founder past_events", letscook: "name story future", private: "team about contact",
  founder: "foundry story vision", cofounder: "foundry team story", role: "foundry founder team_join", person: "foundry team story", foundry: "founder team_join vision", team: "founder team_join ambassador",
  join: "beginner team_join ambassador", free: "join benefits certificate", beginner: "join workshops contribute", campus: "join ambassador beginner", nontech: "team_join join skills", year: "join beginner next_event", benefits: "join next_event mentors", rules: "report join", report: "contact rules",
  next_event: "past_events workshops join", past_events: "next_event workshops partner", last_event: "past_events next_event", register: "next_event solo join", event_about: "past_events next_event partner", event_when: "past_events next_event", event_where: "past_events next_event", event_role: "partner past_events", event_fee: "next_event free", certificate: "next_event workshops", prizes: "next_event mentors", team_size: "solo next_event", solo: "next_event join pairs", event_mode: "next_event past_events",
  services: "host price partner", host: "workshop_topics price workshops", price: "host workshop_topics", workshop_topics: "host price workshops", workshops: "workshop_topics next_event host", speaker: "host partner price", tech: "labs services company", mentors: "next_event solo submit",
  labs: "codeorbit contribute products", products: "codeorbit labs future", codeorbit: "contribute orbit_free projects", orbit_free: "codeorbit contribute", stack: "contribute github orbit_who", orbit_who: "contribute codeorbit", contribute: "beginner github codeorbit", github: "contribute codeorbit",
  projects: "submit codeorbit contribute", submit: "review projects write", pairs: "join contribute projects", articles: "write review", write: "review articles", review: "write submit",
  team_join: "skills jobs ambassador", skills: "team_join ambassador", ambassador: "amb_work amb_perks campus", amb_work: "amb_perks ambassador", amb_perks: "amb_work ambassador", compare: "join team_join ambassador", jobs: "team_join ambassador skills",
  partner: "partners_list speaker past_events", sponsor: "partner next_event contact", company: "services partner contact", partners_list: "partner past_events", vision: "future story join", future: "vision products next_event",
  owl_work: "owl_privacy owl_limits", owl_ai: "owl_work owl_privacy", owl_privacy: "owl_work contact", owl_limits: "about next_event codeorbit", owl_stars: "owl_work", owl_net: "owl_work next_event", contact: "host team_join", social: "join contact", policies: "rules contact",
};
/** Short answers in Hinglish for the questions students ask most. Given when someone asks in Hindi or Hinglish. */
const HINGLISH: Record<string, string[]> = {
  about: ["Hum students ko seekhi hui cheezon se kuch banane mein madad karte hain.", "Hum workshops karte hain, hackathons ke partner bante hain, aur open-source software banate hain."],
  join: ["Community WhatsApp par hai, aur join karna free hai."], free: ["Haan, join karna free hai.", "Kisi event ki fees hui to uske page par likha hoga."],
  beginner: ["Haan, aa sakte ho. Coding aana zaruri nahi hai.", "Hamari workshops basics se shuru hoti hain."], campus: ["Haan. India ke kisi bhi college se aa sakte ho, koi bhi year, koi bhi branch."],
  nontech: ["Haan. Design, media, events aur strategy, sab mein log chahiye."], price: ["Haan, hum campus workshops karte hain. Abhi koi fixed price nahi hai.", "Apni zarurat team ko bhejo, woh quotation denge."],
  host: ["Haan, hum aapke college aakar workshop kar sakte hain.", "Topic, date aur kitne students honge, yeh hamein bata do."], ambassador: ["Form bharo. Phir 15 minute ki call, onboarding, aur aapka pehla event.", "Kisi bhi college, year ya branch se apply kar sakte ho."],
  contribute: ["GitHub par ek aasaan issue chuno, repo fork karo, aur pull request bhejo.", "Beginners ke liye alag issues hain."], owl_privacy: ["Nahi. Aapka sawal aapke device par hi rehta hai.", "Team ko tabhi milta hai jab aap khud bhejo."],
};

/** Where each group's facts come from, for whoever checks them next. `npm run owl:facts` prints the full list. */
export const SOURCE: Record<Group, string> = { bellorzy: "/about", story: "/company/story", people: "database: team", community: "/ambassador, /guidelines, WhatsApp", events: "database: events, lib/recaps.ts", services: "lib/services.ts", labs: "lib/showcase.ts, GitHub", projects: "/projects", articles: "/articles", chances: "/team#join, /ambassador", partners: "database: events", future: "/company/vision", owl: "docs/ask-the-owl" };
export const VERIFIED = "2027-01-01";
/** Answers that change with time. They are built from live data, never written by hand. */
export const LIVE = ["next_event", "past_events", "last_event", "register", "event_mode", "size", "articles", "foundry", "team", "role", "person"];
/** We have not published these facts yet, so the owl says that. */
export const MISSING = ["price", "prizes", "legal", "sponsor", "private"];

export function answerTo(a: Asked, f: OwlFacts, taught: Taught[], size: Size, lang: Lang = "en"): Answer {
  const mine = taught.find((t) => !t.topic && `t${t.id}` === a.topic);
  if (mine) return { say: [mine.answer], go: mine.link ? [{ text: "Read more", href: mine.link }] : undefined, next: ["about", "join"] };
  const r = reply(a, f, size);
  if (lang !== "en" && HINGLISH[a.topic]) { r.say = HINGLISH[a.topic]; r.more = undefined; }
  r.next ??= NEXT[a.topic]?.split(" ");
  return r;
}

function reply(a: Asked, f: OwlFacts, size: Size): Answer {
  const faces = (people: OwlPerson[]): Pic[] => people.filter((m) => m.photo).map((m) => ({ src: m.photo!, name: m.name, at: m.at }));
  const shots = (list: OwlEvent[]): Pic[] => list.map((e) => ({ src: e.pic, name: `${e.title}, ${e.when}`, href: `/events/${e.id}` }));
  const past = f.events.filter((e) => !e.upcoming), coming = f.events.filter((e) => e.upcoming), last = past.at(-1), next = coming[0];
  const boss = holderOf("chairman", f.team) ?? f.team.find((m) => /founder/i.test(m.role));
  const event = f.events.find((e) => e.id === a.event), recap = a.event ? recapOf(a.event) : undefined;
  const about = (e: OwlEvent): Link => ({ text: `About ${e.title}`, href: `/events/${e.id}` });
  const soon: Answer = next
    ? { say: [`${next.title}, ${next.when}.`, [next.where, next.about].filter(Boolean).join(". ")], pics: shots([next]), go: [next.link ? { text: "Register", href: next.link } : about(next)] }
    : { say: ["Our next event hasn’t been announced yet.", "You can join our community. Dates go there first."], go: [WHATSAPP, { text: "Past events", href: "/events/past" }] };
  const person = (m?: OwlPerson): Answer => m ? { say: [`${m.name}, ${m.role}.`], pics: faces([m]), faces: true, go: [TEAM, ...profilesOf(m.name).filter((p) => p.url.includes("linkedin")).slice(0, 1).map((p) => ({ text: "LinkedIn", href: p.url }))] } : { say: ["I don’t know that person. Here is everyone in the Foundry."], pics: faces(f.team), faces: true, go: [TEAM] };
  const orbit = showcaseOf("codeorbit")!, openOrbit: Link = { text: "Open CodeOrbit", href: orbit.live };
  const names = (list: string[]) => list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;

  switch (a.topic) {
    case "about": return { say: ["We help students turn what they learn into things they build.", "We are not a college club. We run workshops, partner with hackathons and make open-source software."], more: [`We started in 2026 as Let’s Cook. More than ${f.members} people are in our community now.`], go: [{ text: "What we do", href: "/about" }] };
    case "name": return { say: ["It is a name we made up, so it has no dictionary meaning.", "We picked it when Let’s Cook grew beyond events."], go: [{ text: "Why Bellorzy?", href: "/about#why-bellorzy" }] };
    case "owl": return { say: ["Because an owl is curious, and it notices what others miss."], go: [{ text: "Why Bellorzy?", href: "/about#why-bellorzy" }] };
    case "tagline": return { say: ["See what others miss: a problem nobody is working on, or a skill you didn’t know you had."], go: [{ text: "Why Bellorzy?", href: "/about#why-bellorzy" }] };
    case "values": return { say: [`${f.values.join(". ")}.`], go: [{ text: "What each one means", href: "/about#values" }] };
    case "colours": return { say: ["Dark navy and blue, with a little cyan. Orange is for my beak."] };
    case "legal": return { say: ["No, we are not a multinational. Today, Bellorzy is a community run by students.", "We haven’t published any company registration."], go: [MAIL] };
    case "private": return { say: ["That information isn’t publicly available.", "I can tell you about our people, our events and our work."], go: [TEAM] };
    case "size": return { say: [`More than ${f.members} people are in our community.`], go: [WHATSAPP] };
    case "place": return { say: ["We are from India, and our own workshops so far were online.", "We don’t have a public office address."], go: [EVENTS] };
    case "story": return { say: ["We started in 2026 as Let’s Cook, and became Bellorzy that December."], more: ["Our first event, Origin, was on 10 October 2026. In November we ran Artifact and partnered with two hackathons."], go: [{ text: "Walk through our story", href: "/company/story" }] };
    case "letscook": return { say: ["Let’s Cook was our first name. Same people, same community.", "We became Bellorzy in December 2026, because we wanted to do more than events."], go: [{ text: "Our story", href: "/company/story" }] };
    case "founder": return { say: [boss ? `${boss.name}, our ${boss.role}.` : "You can meet our founder on the team page.", "He started Let’s Cook in 2026. It is now Bellorzy."], pics: boss ? faces([boss]) : [], faces: true, go: [TEAM] };
    case "cofounder": return { say: [`We list one founder, ${boss?.name ?? "on our team page"}.`, `${f.team.length} people lead Bellorzy together. We call them the Foundry.`], go: [TEAM] };
    case "role": { const m = holderOf(a.role ?? "", f.team); return m ? person(m) : { say: ["Nobody has that title right now. Here is who leads Bellorzy."], pics: faces(f.team), faces: true, go: [TEAM] }; }
    case "person": return person(f.team.find((m) => m.id === a.person));
    case "foundry": { const ceo = holderOf("ceo", f.team); return { say: [`The Foundry is the team that leads Bellorzy. It has ${f.team.length} people.`, ceo ? `${ceo.name} is our CEO.` : ""].filter(Boolean), pics: faces(f.team), faces: true, go: [{ text: "See who does what", href: "/team" }] }; }
    case "team": return { say: [`These ${f.team.length} people lead Bellorzy, and more students work with them.`], pics: faces(f.team), faces: true, go: [TEAM] };

    case "join": return { say: ["Join our WhatsApp community. It is free, and there is no form."], go: [WHATSAPP] };
    case "free": return { say: ["Yes, joining the community is free.", "If an event ever has a fee, its page will say so."], go: [WHATSAPP] };
    case "beginner": return { say: ["Yes. You don’t need to know coding to join.", "Our workshops start from the basics."], go: [WHATSAPP, { text: "See our workshops", href: "/events" }] };
    case "campus": return { say: ["Yes. You can join from any college in India, in any year or branch."], go: [WHATSAPP] };
    case "nontech": return { say: ["Yes. We need people in design, media, events and strategy, not only code."], go: [{ text: "See the team roles", href: "/team/join" }, WHATSAPP] };
    case "year": return { say: ["Students from any year can join.", "If you are under 18, please ask a parent or guardian first."], go: [WHATSAPP] };
    case "benefits": return { say: ["You hear about events first, and you meet people to build with.", "You can also show your project, write an article, or get feedback after a hackathon."], go: [WHATSAPP, { text: "About the community", href: "/community" }] };
    case "rules": return { say: ["Be kind, be honest, give credit, and don’t spam."], go: [{ text: "Read the guidelines", href: "/guidelines" }] };
    case "report": return { say: ["Email the team and say what happened. A person will read it.", "If someone is in danger, call your local emergency number first."], go: [MAIL, { text: "Guidelines", href: "/guidelines" }] };

    case "next_event": return soon;
    case "register": return next ? { say: [next.link ? `Yes, for ${next.title}.` : `${next.title} is coming, but registration isn’t open yet.`, next.when], go: soon.go } : { say: ["No registrations are open right now.", "Our next event hasn’t been announced yet. Join our community for updates."], go: [WHATSAPP] };
    case "past_events": return { say: [`${past.length} events so far. ${past.filter((e) => e.own).length} were our own, and we were the community partner for ${past.filter((e) => !e.own).length}.`], pics: shots(past), go: [{ text: "Past events", href: "/events/past" }] };
    case "last_event": return last ? { say: [`${last.title}, on ${last.when}.`, last.about], pics: shots([last]), go: [about(last)] } : soon;
    case "event_about": return event ? { say: [event.about, `${event.when}. ${event.where}.`], more: recap?.parts.map(([t, s]) => `${t}: ${s}`), pics: shots([event]), go: [about(event)] } : soon;
    case "event_when": return event ? { say: [`${event.title} ${event.upcoming ? "is" : "was"} on ${event.when}.`], go: [about(event)] } : soon;
    case "event_where": return event ? { say: [`${event.title} ${event.upcoming ? "is at" : "was at"} ${event.where.replace(/, by .*/, "")}.`.replace(/(is|was) at Online, /, "$1 online, on ")], go: [about(event)] } : soon;
    case "event_role": return event ? event.own ? { say: [`Yes, ${event.title} was our own event.`], go: [about(event)] } : { say: [`We were the community partner for ${event.title}. We did not organise it.`, recap?.host ? `The organiser was ${recap.host.split(",")[0]}.` : ""].filter(Boolean), more: recap?.parts.map(([, s]) => s), go: [about(event)] } : soon;
    case "event_fee": return { say: ["If an event has a fee, its page will say so before you register.", "Joining the community is always free."], go: [EVENTS] };
    case "certificate": return { say: ["Yes, we give certificates for our workshops.", "For a hackathon, check its event page. Ambassadors get a certificate after one term."], go: [MAIL] };
    case "prizes": return { say: ["We haven’t announced any prizes. If an event has them, its page will say so."], go: [EVENTS] };
    case "team_size": return { say: ["We announce the team size with each event, so check that event’s page."], go: [EVENTS] };
    case "solo": return { say: ["Yes, join our community and look for teammates there.", "Each hackathon decides if you can take part alone, so check its page."], go: [WHATSAPP] };
    case "event_mode": return next ? { say: [`${next.title}: ${next.where || "the place isn’t announced yet"}.`, next.when], go: soon.go } : { say: ["Our next event hasn’t been announced, so I can’t say yet.", past.filter((e) => e.own).every((e) => /^online/i.test(e.where)) ? "Our own events so far were all online." : "Each event page says where it is."], go: [WHATSAPP] };

    case "services": return { say: ["Campus workshops, hackathon partnerships, speakers, judges and mentors.", "We don’t offer technology services yet."], go: [HOST] };
    case "host": return { say: ["Yes, we can run a workshop at your college.", "Tell us the topic, the date and how many students."], go: [{ text: "Ask for a workshop", href: "/services/campus#enquiry" }] };
    case "price": return { say: ["We don’t publish a standard price for campus workshops yet.", "Share what you need, and our team will send a quotation."], go: [{ text: "Request a quotation", href: "/services/campus#enquiry" }] };
    case "workshop_topics": return { say: ["Git and GitHub, web development, and AI tools.", "If you need another topic, ask us."], go: [{ text: "Campus workshops", href: "/services/campus" }] };
    case "workshops": return { say: ["Hands-on and made for beginners. You build something during the session."], pics: shots(past.filter((e) => e.own)), go: [{ text: "Past events", href: "/events/past" }, { text: "Host one with us", href: "/services/campus" }] };
    case "speaker": return { say: ["Yes. We can send speakers, judges and mentors to your event."], go: [{ text: "Invite a speaker", href: "/services/speakers" }, { text: "Ask for judges or mentors", href: "/services/mentors" }] };
    case "tech": return { say: ["Not yet. We don’t build websites or apps for clients today."], go: [{ text: "See what we build", href: "/labs" }] };
    case "mentors": return { say: ["Yes. After a hackathon, send us your project and we will give you feedback, even if you lost.", "We don’t have a full mentorship programme yet."], go: [{ text: "Ask for feedback", href: "/services/mentors#enquiry" }] };

    case "labs": return { say: ["Labs is where we build software in the open.", "CodeOrbit is live. It is our first one."], pics: [{ src: "/assets/projects/codeorbit-home-800.webp", name: "CodeOrbit", href: "/products/codeorbit" }], go: [{ text: "Visit Labs", href: "/labs" }] };
    case "products": return { say: ["We don’t have a commercial product yet.", "CodeOrbit is live, but it is free and open source. Our merch shop isn’t open yet."], go: [{ text: "See CodeOrbit", href: "/projects/codeorbit" }] };
    case "codeorbit": return { say: [orbit.about.split(". ").slice(0, 2).join(". ") + "."], more: [orbit.about.split(". ").slice(2).join(". "), `${orbit.status}. Built with ${names(orbit.stack)}.`], pics: [{ src: "/assets/projects/codeorbit-home-800.webp", name: "CodeOrbit", href: "/products/codeorbit" }], go: [openOrbit, { text: "Discover CodeOrbit", href: "/products/codeorbit" }] };
    case "orbit_free": return { say: ["Yes, CodeOrbit is free and open source. You don’t need an account."], go: [openOrbit] };
    case "stack": return { say: [`${names(orbit.stack)}. The licence is MIT.`], go: [{ text: "See the code", href: "https://github.com/Bellorzy/CodeOrbit" }] };
    case "orbit_who": return { say: [`${names(orbit.contributors)}.`, "Anyone can add to it, including you."], go: [{ text: "Discover CodeOrbit", href: "/products/codeorbit" }] };
    case "contribute": return { say: ["Pick an easy issue on GitHub, fork the project, and send a pull request.", "Beginners are welcome."], go: [{ text: "Easy first issues", href: orbit.issues }, { text: "How to contribute", href: "/labs/open-source" }] };
    case "github": return { say: ["All our open-source code is on GitHub."], go: [{ text: "Open our GitHub", href: social("github") }] };
    case "projects": return { say: [f.projects === 1 ? "There is one project in the gallery so far, and it is ours. Yours could be next." : `There are ${f.projects} projects in the gallery.`], go: [{ text: "Open the gallery", href: "/projects" }] };
    case "submit": return { say: ["Yes. Log in with Google and add your project. We check it before it goes live."], go: [{ text: "Add a project", href: "/projects/new" }] };
    case "pairs": return { say: ["Ask in our WhatsApp community. That is where people find each other.", "You can also work on CodeOrbit with us."], go: [WHATSAPP, { text: "Easy first issues", href: orbit.issues }] };
    case "articles": return { say: [f.articles === 1 ? "There is one article so far. We have only just started." : `There are ${f.articles} articles, written by students and our team.`], go: [{ text: "Read articles", href: "/articles" }] };
    case "write": return { say: ["Yes, students can write here. Log in with Google and start.", "Our team reads every article before it goes live."], go: [{ text: "Write an article", href: "/articles/new" }] };
    case "review": return { say: ["Someone from our team reads it, then it goes live or comes back with a note.", "We don’t promise a fixed time. You can see the status in your account."], go: [{ text: "Your account", href: "/account" }] };

    case "team_join": return { say: ["Fill in the short form on the team page. Designers, writers, organisers and developers can all apply."], go: [{ text: "Apply for the team", href: "/team/join" }] };
    case "skills": return { say: [`You can pick from ${names(ROLES.map((x) => x))}.`, "You don’t need to be an expert. We look for people who take charge of something and finish it."], go: [{ text: "Apply for the team", href: "/team/join" }] };
    case "ambassador": return { say: ["Apply on the ambassador page. Then there is a 15-minute call, onboarding, and your first event.", "Any college, year or branch is fine, and you don’t need to code."], go: [{ text: "Apply to be an ambassador", href: "/ambassador#apply" }] };
    case "amb_work": return { say: ["You run Bellorzy events at your college and tell students about us.", "It takes about 2 to 4 hours a week, and you can pause for exams."], go: [{ text: "About ambassadors", href: "/ambassador" }] };
    case "amb_perks": return { say: ["A certificate after one term, and real experience running events.", "It is volunteer work, so it isn’t paid."], go: [{ text: "See everything you get", href: "/ambassador" }] };
    case "compare": return { say: ["The community is for everyone: join on WhatsApp, learn and meet people.", "The team runs Bellorzy: you apply, and you take charge of something."], go: [{ text: "Ways to be part of it", href: "/community/join" }, { text: "Apply for the team", href: "/team/join" }] };
    case "jobs": return { say: ["We don’t have paid jobs or internships right now.", "Working with our team or as an ambassador is volunteer work."], go: [{ text: "Join the team", href: "/team/join" }] };

    case "partner": return { say: ["Yes, we can be your community partner. We tell our members and help bring teams to you."], go: [{ text: "Send us the details", href: "/services/partners#enquiry" }] };
    case "sponsor": return { say: ["We don’t have sponsorship packages yet, but we would like to hear from you."], go: [MAIL] };
    case "company": return { say: ["Tell us what you have in mind: an event, a workshop, or something new."], go: [{ text: "Send us the details", href: "/contact" }, MAIL] };
    case "partners_list": return { say: [`We were the community partner for ${names(past.filter((e) => !e.own).map((e) => e.title))}.`, `The organisers were ${names(past.filter((e) => !e.own).flatMap((e) => recapOf(e.id)?.host?.split(",")[0] ?? []))}.`], go: [{ text: "Past events", href: "/events/past" }] };
    case "vision": return { say: ["To grow from a student community in India into a global technology company.", "We are not there yet."], go: [{ text: "Where we are going", href: "/company/vision" }] };
    case "future": return { say: ["Community first. Then services, then Labs, then products of our own."], go: [{ text: "Where we are going", href: "/company/vision" }] };

    case "owl_work": return { say: [`I am a small program that learned from ${size.lessons.toLocaleString("en-IN")} example questions, on your device.`, "I match your question to the closest topic, then give you the answer saved for it."], more: [`I know ${size.topics} topics. I got ${EXAM.right}% right the first time I took a test of ${EXAM.questions} questions. I turned down ${EXAM.outside}% of the ones that were not about Bellorzy.`, "When I am not sure, I ask you or say so. The star map is a picture of my topics, not of a brain."] };
    case "owl_ai": return { say: ["I am a small AI, not a person and not ChatGPT.", "I only know Bellorzy, and I never make up an answer. I pick from saved ones."] };
    case "owl_privacy": return { say: ["No. Your questions stay on your device, and I forget them when you close the page.", "The team sees a question only if you press the button to send it."], go: [{ text: "Privacy", href: "/privacy" }] };
    case "owl_limits": return { say: ["Ask me anything about Bellorzy: joining, events, workshops, projects or our people.", "I don’t know about other things, and I can be wrong."] };
    case "owl_stars": return { say: ["Each star is a question I learned from. Stars about the same subject sit together.", "It is a map of what I know."] };
    case "owl_net": return { say: ["No, I don’t search the internet.", "Our events, people and projects come from this website, so those stay up to date."] };
    case "contact": return { say: ["Email us. A person from the team reads every message."], go: [MAIL, { text: "Use the form", href: "/contact" }] };
    case "social": return { say: ["We are on Instagram, LinkedIn, X and GitHub."], go: SOCIAL.filter((s) => ["instagram", "linkedin", "x"].includes(s.k)).map((s) => ({ text: { instagram: "Instagram", linkedin: "LinkedIn", x: "X" }[s.k]!, href: s.u })) };
    case "policies": return { say: ["Here they are. We wrote them to be easy to read."], go: [{ text: "Privacy", href: "/privacy" }, { text: "Cookies", href: "/cookies" }, { text: "Terms", href: "/terms" }, { text: "Accessibility", href: "/accessibility" }] };

    case "new_here": return { say: ["Welcome. What would you like to do first?"], options: [["Learn a skill", "workshops"], ["Build a project", "new_build"], ["Take part in a hackathon", "next_event"], ["Meet the community", "join"], ["Join the team", "team_join"], ["Work with Bellorzy", "services"]] };
    case "new_build": return { say: ["Good choice. Have you worked on a project before?"], options: [["I am a beginner", "contribute"], ["I have some experience", "codeorbit"], ["I already have a project", "submit"]] };
    case "hello": return { say: ["Hello. What would you like to know?"], next: ["about", "join", "next_event"] };
    case "thanks": return { say: ["You’re welcome. Hoot."], next: ["next_event", "join"] };
    case "rude": return { say: ["Sorry, I got that wrong. Try asking in other words, or write to the team."], go: [MAIL], next: ["owl_limits"] };
    default: return { say: ["I’m not sure about that yet."], go: [MAIL] };
  }
}
export const nameOf = (topic: string, taught: Taught[]) => LABELS[topic] ?? taught.find((t) => `t${t.id}` === topic)?.label ?? topic;
export const questionOf = (topic: string, taught: Taught[]) => ASK[topic] ?? nameOf(topic, taught);
export { GROUP_OF };
