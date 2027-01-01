export const site = {
  url: process.env.SITE_URL || "https://bellorzy.com",
  email: "foundry@letscook.co.in", // change after bellorzy.com email is ready
  // The main button. Change these two lines if the main action changes.
  actionLabel: "Join on WhatsApp",
  actionHref: "https://chat.whatsapp.com/Gogg1uWXakiEPFmmtQrTHL",
};

/** The main menu, in the order the website plan gives. `also` are other addresses that belong to the same item. */
export const MENU: { href: string; label: string; also: string[] }[] = [
  { href: "/articles", label: "Articles", also: [] },
  { href: "/services", label: "Services", also: [] },
  { href: "/events", label: "Events", also: [] },
  { href: "/labs", label: "Labs", also: ["/projects"] },
  { href: "/community", label: "Community", also: ["/ambassador"] },
  { href: "/about", label: "Company", also: ["/team"] },
];

export const FOOTER: [string, [string, string][]][] = [
  ["Explore", [["/articles", "Articles"], ["/events", "Events"], ["/projects", "Projects"], ["/merch", "Merch"]]],
  ["Take part", [["/ambassador", "Campus ambassadors"], ["/articles/new", "Write an article"], ["/projects/new", "Add a project"], ["/account", "Your account"]]],
  ["Work with us", [["/services", "Services"], ["/events#host", "Host an event"], ["/partner", "Partner with us"]]],
  ["Company", [["/about", "About Bellorzy"], ["/about#story", "Our story"], ["/team", "The Foundry"], ["/links", "All links"], ["/portal", "Team portal"]]],
];

/** The small links at the bottom of every page. */
export const LEGAL = [["/privacy", "Privacy"], ["/terms", "Terms"], ["/accessibility", "Accessibility"], ["/guidelines", "Guidelines"]] as const;

/** Pages in the website plan that are not built yet, and the closest thing we have. Delete each line when its page exists. */
export const PENDING = [
  ["/services", "/events#host"],
  ["/partner", "/events#host"],
  ["/labs", "/projects"],
  ["/community", "/links"],
  ["/contact", "/links"],
] as const;

/** Pages people can open from the links page. */
export const PAGES = [
  ["/events", "Events"],
  ["/projects", "Projects"],
  ["/articles", "Articles"],
  ["/team", "Team"],
  ["/ambassador", "Ambassadors"],
  ["/merch", "Merch"],
  ["/about", "About"],
] as const;
