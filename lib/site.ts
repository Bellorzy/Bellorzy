export const site = {
  url: process.env.SITE_URL || "https://bellorzy.com",
  email: "foundry@letscook.co.in", // change after bellorzy.com email is ready
  // The main button. Change these two lines if the main action changes.
  actionLabel: "Join on WhatsApp",
  actionHref: "https://chat.whatsapp.com/Gogg1uWXakiEPFmmtQrTHL",
};

export const PAGES = [
  ["/events", "Events"],
  ["/projects", "Projects"],
  ["/articles", "Articles"],
  ["/team", "Team"],
  ["/ambassador", "Ambassadors"],
  ["/merch", "Merch"],
  ["/about", "About"],
] as const;
