import { SERVICES } from "./services";

/** The main menu. `also` are other addresses that belong to the same item. Every link here must open a real page. */
export type MenuItem = { href: string; label: string; also: string[]; items: [string, string][] };
export const MENU: MenuItem[] = [
  { href: "/articles", label: "Articles", also: [], items: [["/articles", "Explore articles"], ["/articles/new", "Write an article"]] },
  { href: "/services", label: "Services", also: [], items: [["/services", "All services"], ...SERVICES.map((s): [string, string] => [`/services/${s.slug}`, s.name])] },
  { href: "/events", label: "Events", also: [], items: [["/events", "Explore events"], ["/events#past", "Past events"], ["/events#host", "Host an event"]] },
  { href: "/labs", label: "Labs", also: ["/projects"], items: [["/labs", "Explore Labs"], ["/projects/codeorbit", "CodeOrbit"], ["/projects", "Community projects"], ["/labs#contribute", "Contribute on GitHub"], ["/projects/new", "Add your project"]] },
  { href: "/community", label: "Community", also: ["/ambassador", "/guidelines", "/links"], items: [["/community", "Explore community"], ["/community#join", "Join Bellorzy"], ["/ambassador", "Campus ambassadors"], ["/guidelines", "Community guidelines"], ["/links", "Social channels"]] },
  { href: "/about", label: "Company", also: ["/team"], items: [["/about", "About Bellorzy"], ["/about#story", "Our story"], ["/team", "The Foundry"], ["/team#join", "Join the team"], ["/about#ask-the-owl", "Ask the Owl"], ["/partner?type=general#enquiry", "Contact"]] },
];

export const FOOTER: [string, [string, string][]][] = [
  ["Explore", [["/articles", "Articles"], ["/events", "Events"], ["/labs", "Labs"], ["/projects", "Projects"], ["/merch", "Merch"]]],
  ["Community", [["/community", "Join Bellorzy"], ["/ambassador", "Campus ambassadors"], ["/articles/new", "Write an article"], ["/projects/new", "Add a project"], ["/guidelines", "Guidelines"]]],
  ["Work with us", [["/services", "Services"], ["/services/campus", "Campus workshops"], ["/services/partners", "Event partnerships"], ["/events#host", "Host an event"], ["/partner?type=general#enquiry", "Contact"]]],
  ["Company", [["/about", "About"], ["/team", "The Foundry"], ["/team#join", "Join the team"], ["/about#ask-the-owl", "Ask the Owl"], ["/portal", "Team portal"]]],
];

/** The small links at the bottom of every page. */
export const LEGAL = [["/privacy", "Privacy"], ["/terms", "Terms"], ["/accessibility", "Accessibility"]] as const;

/** Pages people can open from the links page. */
export const PAGES = [
  ["/community", "Community"],
  ["/events", "Events"],
  ["/labs", "Labs"],
  ["/projects", "Projects"],
  ["/articles", "Articles"],
  ["/services", "Services"],
  ["/team", "Team"],
  ["/ambassador", "Ambassadors"],
  ["/merch", "Merch"],
  ["/about", "About"],
] as const;
