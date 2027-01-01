import type { Topic } from "../engine/brain";

/** The 13 constellations. Every topic belongs to one. */
export const GROUPS = {
  bellorzy: "Bellorzy", story: "Our story", people: "People", community: "Community", events: "Events", services: "Services", labs: "Labs",
  projects: "Projects", articles: "Articles", chances: "Opportunities", partners: "Partnerships", future: "The future", owl: "About the owl",
} as const;
export type Group = keyof typeof GROUPS;
/**
 * Topics, by constellation: [id, name people see, noun]. The noun is what "it" means in the next question.
 * Names stay short, because they are also buttons.
 */
const LIST: Record<Group, [string, string, string?][]> = {
  bellorzy: [["about", "What we do", "bellorzy"], ["name", "The name", "the name bellorzy"], ["owl", "Why an owl", "the owl"], ["tagline", "See the Unseen", "the tagline"], ["values", "What we believe"], ["colours", "Our colours"], ["legal", "Legal status"], ["size", "How many we are"], ["place", "Where we are"]],
  story: [["story", "How it began", "bellorzy"], ["letscook", "Let’s Cook", "letscook"]],
  people: [["founder", "Our founder"], ["cofounder", "Co-founders"], ["role", "Who does what"], ["person", "A team member"], ["foundry", "The Foundry", "the foundry"], ["team", "The team", "the team"]],
  community: [["join", "How to join", "the community"], ["free", "Is it free?", "the community"], ["beginner", "Beginners", "the community"], ["campus", "Other colleges", "the community"], ["nontech", "Not from tech", "the community"], ["year", "Which year", "the community"], ["benefits", "What you get", "the community"], ["rules", "Guidelines"], ["report", "Report something"], ["new_here", "I am new here"]],
  events: [["next_event", "Next event", "the next event"], ["past_events", "Past events", "the past events"], ["last_event", "Latest event", "the last event"], ["register", "Registration", "the next event"], ["event_about", "An event"], ["event_when", "When an event was"], ["event_where", "Where an event was"], ["event_role", "Our part in an event"], ["event_fee", "Entry fees", "the event"], ["certificate", "Certificates"], ["prizes", "Prizes"], ["team_size", "Team size"], ["solo", "Without a team"], ["event_mode", "Online or offline"]],
  services: [["services", "What we offer", "services"], ["host", "Host a workshop", "hosting a workshop at our college"], ["price", "Workshop prices", "hosting a workshop at our college"], ["workshop_topics", "Workshop topics", "hosting a workshop at our college"], ["workshops", "Our workshops", "a workshop"], ["speaker", "Speakers and judges", "a speaker"], ["tech", "Technology services"], ["mentors", "Project feedback"]],
  labs: [["labs", "Labs", "bellorzy labs"], ["products", "Products"], ["codeorbit", "CodeOrbit", "codeorbit"], ["orbit_free", "Is CodeOrbit free?", "codeorbit"], ["stack", "How CodeOrbit is built", "codeorbit"], ["orbit_who", "Who made CodeOrbit", "codeorbit"], ["contribute", "Contribute", "codeorbit"], ["github", "GitHub"]],
  projects: [["projects", "Student projects", "projects"], ["submit", "Add a project", "my project"], ["pairs", "Build with someone"]],
  articles: [["articles", "Read articles", "articles"], ["write", "Write an article", "my article"], ["review", "How review works", "my article"]],
  chances: [["team_join", "Join the team", "joining the team"], ["skills", "Team roles", "joining the team"], ["ambassador", "Ambassadors", "an ambassador"], ["amb_work", "What ambassadors do", "an ambassador"], ["amb_perks", "What ambassadors get", "an ambassador"], ["compare", "Member or team?"], ["jobs", "Jobs and internships"]],
  partners: [["partner", "Partner with us", "a partnership"], ["sponsor", "Sponsor us", "a sponsorship"], ["company", "For companies", "a partnership"], ["partners_list", "Our partners"]],
  future: [["vision", "Our vision"], ["future", "What comes next"]],
  owl: [["owl_work", "How I work"], ["owl_ai", "Am I an AI?"], ["owl_privacy", "Your questions"], ["owl_limits", "What I know"], ["owl_stars", "The stars"], ["owl_net", "Am I online?"], ["contact", "Talk to a person", "the team"], ["social", "Social media"], ["policies", "Policies"], ["private", "Private details"]],
};
const NEEDS: Record<string, Topic["needs"]> = { event_about: "event", event_when: "event", event_where: "event", event_role: "event", person: "person", role: "role" };

export const LABELS: Record<string, string> = {}, GROUP_OF: Record<string, Group> = {};
export const TOPICS: Topic[] = [];
for (const [g, list] of Object.entries(LIST) as [Group, (typeof LIST)[Group]][]) for (const [id, label, noun] of list) { LABELS[id] = label; GROUP_OF[id] = g; TOPICS.push({ id, noun, group: g, needs: NEEDS[id], ...(id === "join" && { general: true }) }); }
for (const id of ["hello", "thanks", "rude"]) TOPICS.push({ id, aside: true });
TOPICS.push({ id: "other" });

/** Famous names that are not us. A question with one of these is not about Bellorzy. */
export const STRANGERS = "google microsoft apple amazon facebook meta tesla netflix spotify openai nvidia intel samsung sony adobe oracle uber ola zomato swiggy flipkart myntra reliance tata infosys wipro tcs isro nasa iit iits nit iim bits harvard stanford mit oxford cambridge ibm elon musk bezos zuckerberg gates modi trump biden obama putin kohli dhoni sachin tendulkar rohit messi ronaldo bollywood hollywood ipl fifa olympics cricket football bitcoin ethereum netaji gandhi nehru einstein newton pakistan china america canada australia germany france russia england london paris dubai army navy police iphone ipad macbook android windows whatsap tiktok pubg minecraft java docker kubernetes react angular django".split(" ");
