/**
 * Every menu on the site. The bar at the top, its panels, the section bars, the footer and the links page all read from here.
 * This file goes to the browser, so it must not import services.ts or anything else that is big. A test checks that every link has a page.
 */
export type Links = [href: string, label: string][];
/** `big` are the main pages, in large type. `small` are groups of smaller links next to them. */
export type MenuItem = { href: string; label: string; big: Links; small: [title: string, links: Links][] };

export const MENU: MenuItem[] = [
  { href: "/products", label: "Products", big: [["/products", "Explore all products"], ["/products/codeorbit", "CodeOrbit"]],
    small: [["CodeOrbit", [["/products/codeorbit#features", "Features"], ["/products/codeorbit#how", "How it works"], ["/products/codeorbit#privacy", "Privacy"], ["/products/codeorbit#questions", "Questions"]]], ["More", [["/merch", "Merch"]]]] },
  { href: "/services", label: "Services", big: [["/services", "All services"], ["/services/campus", "Campus workshops"], ["/services/partners", "Event partnerships"], ["/services/speakers", "Speaker sessions"], ["/services/mentors", "Judges and mentors"]],
    small: [["Work with us", [["/services/case-studies", "Previous work"], ["/services/enquiry", "Request a quotation"], ["/partner", "Partner with Bellorzy"], ["/contact", "Contact us"]]]] },
  { href: "/labs", label: "Labs", big: [["/labs", "Explore Bellorzy Labs"], ["/projects", "Projects"], ["/labs/open-source", "Open source"], ["/labs/build-in-pairs", "Build in pairs"]],
    small: [["Take part", [["/labs/contributors", "Contributors"], ["/projects/new", "Submit a project"], ["https://github.com/Bellorzy", "GitHub"]]]] },
  { href: "/events", label: "Events", big: [["/events", "Explore events"], ["/events/upcoming", "Upcoming events"], ["/events/past", "Past events"], ["/events/workshops", "Workshops"], ["/events/hackathons", "Hackathons"]],
    small: [["Run one with us", [["/events/host", "Host an event"], ["/services/partners", "Event partnerships"]]]] },
  { href: "/community", label: "Community", big: [["/community", "Explore community"], ["/community/opportunities", "Member opportunities"], ["/ambassador", "Campus ambassadors"], ["/community/join", "Join Bellorzy"]],
    small: [["Good to know", [["/guidelines", "Community guidelines"], ["/links", "Social channels"]]]] },
  { href: "/articles", label: "Articles", big: [["/articles", "All articles"], ["/articles/new", "Write an article"]],
    small: [["For writers", [["/articles/guidelines", "Editorial guidelines"]]]] },
  { href: "/about", label: "Company", big: [["/about", "About Bellorzy"], ["/company/story", "Our story"], ["/company/vision", "Our vision"], ["/company/impact", "Our impact"], ["/team", "The Foundry"]],
    small: [["Get in touch", [["/contact", "Contact"], ["/partner", "Partner with us"], ["/team/join", "Join the team"]]], ["More", [["/about#ask-the-owl", "Ask the Owl"]]]] },
];

/** The second bar, under the main one. `own` are the addresses a section covers. The first section that matches wins. */
export type Section = { name: string; href: string; own: string[]; links: Links; action?: [href: string, label: string] };
export const SECTIONS: Section[] = [
  { name: "CodeOrbit", href: "/products/codeorbit", own: ["/products/codeorbit"], links: [["/products/codeorbit", "Overview"], ["/products/codeorbit#features", "Features"], ["/products/codeorbit#how", "How it works"], ["/products/codeorbit#privacy", "Privacy"], ["/products/codeorbit#questions", "Questions"]], action: ["https://bellorzy.github.io/CodeOrbit/", "Open the app"] },
  { name: "Bellorzy Products", href: "/products", own: ["/products"], links: [["/products", "Overview"], ["/products/codeorbit", "CodeOrbit"]] },
  { name: "Bellorzy Services", href: "/services", own: ["/services"], links: [["/services", "Overview"], ["/services/campus", "Workshops"], ["/services/partners", "Partnerships"], ["/services/speakers", "Speakers"], ["/services/mentors", "Mentoring"], ["/services/case-studies", "Previous work"], ["/services/enquiry", "Enquiry"]] },
  { name: "Bellorzy Labs", href: "/labs", own: ["/labs", "/projects"], links: [["/labs", "Overview"], ["/projects", "Projects"], ["/labs/open-source", "Open source"], ["/labs/build-in-pairs", "Build in pairs"], ["/labs/contributors", "Contributors"]] },
  { name: "Bellorzy Events", href: "/events", own: ["/events"], links: [["/events", "Overview"], ["/events/upcoming", "Upcoming"], ["/events/past", "Past events"], ["/events/workshops", "Workshops"], ["/events/hackathons", "Hackathons"], ["/events/host", "Host an event"]] },
  { name: "Bellorzy Community", href: "/community", own: ["/community", "/ambassador", "/guidelines"], links: [["/community", "Overview"], ["/community/opportunities", "Opportunities"], ["/ambassador", "Ambassadors"], ["/guidelines", "Guidelines"], ["/community/join", "Join"]] },
  { name: "Bellorzy Articles", href: "/articles", own: ["/articles"], links: [["/articles", "All articles"], ["/articles/guidelines", "Guidelines"], ["/articles/new", "Write"]] },
  { name: "Bellorzy", href: "/about", own: ["/about", "/company", "/team", "/contact", "/partner"], links: [["/about", "Overview"], ["/company/story", "Our story"], ["/company/vision", "Our vision"], ["/company/impact", "Our impact"], ["/team", "The Foundry"], ["/team/join", "Join the team"], ["/contact", "Contact"]] },
];
const under = (path: string, p: string) => path === p || path.startsWith(`${p}/`);
export const sectionOf = (path: string) => SECTIONS.find((s) => s.own.some((p) => under(path, p)));
/** The link that matches the page best: /events/origin has none of its own, so nothing is marked. */
export const activeIn = (s: Section, path: string) => s.links.filter(([h]) => !h.includes("#") && (h === path || (h !== s.href && under(path, h)))).sort((a, b) => b[0].length - a[0].length)[0]?.[0];
/** Which item in the top bar a page belongs to. */
export const topOf = (path: string) => { const s = sectionOf(path); return s && MENU.find((m) => s.href === m.href || s.href.startsWith(`${m.href}/`))?.href; };

export const FOOTER: [string, Links][] = [
  ["Products", [["/products", "All products"], ["/products/codeorbit", "CodeOrbit"], ["/merch", "Merch"]]],
  ["Services", [["/services", "All services"], ["/services/campus", "Campus workshops"], ["/services/partners", "Event partnerships"], ["/services/speakers", "Speaker sessions"], ["/services/mentors", "Judges and mentors"], ["/services/case-studies", "Previous work"], ["/services/enquiry", "Request a quotation"]]],
  ["Innovation", [["/labs", "Bellorzy Labs"], ["/labs/open-source", "Open source"], ["/projects", "Projects"], ["/labs/contributors", "Contributors"], ["/labs/build-in-pairs", "Build in pairs"]]],
  ["Community", [["/community", "Explore community"], ["/events", "Events"], ["/community/opportunities", "Opportunities"], ["/ambassador", "Campus ambassadors"], ["/articles", "Articles"], ["/community/join", "Join Bellorzy"], ["/guidelines", "Guidelines"]]],
  ["Company", [["/about", "About Bellorzy"], ["/company/story", "Our story"], ["/company/vision", "Our vision"], ["/company/impact", "Our impact"], ["/team", "The Foundry"], ["/team/join", "Join our team"], ["/partner", "Partner with us"]]],
];
/** The small links at the bottom of every page. */
export const LEGAL: Links = [["/privacy", "Privacy"], ["/terms", "Terms"], ["/accessibility", "Accessibility"], ["/contact", "Contact"], ["/portal", "Team portal"]];
/** Shown in the search box before anything is typed. */
export const QUICK: Links = [["/products/codeorbit", "CodeOrbit"], ["/services/campus", "Campus workshops"], ["/events/upcoming", "Upcoming events"], ["/community/join", "Join Bellorzy"], ["/contact", "Contact us"]];
/** Pages people can open from the links page. */
export const PAGES: Links = [["/community", "Community"], ["/events", "Events"], ["/products", "Products"], ["/labs", "Labs"], ["/articles", "Articles"], ["/services", "Services"], ["/team", "Team"], ["/ambassador", "Ambassadors"], ["/merch", "Merch"], ["/about", "About"]];
