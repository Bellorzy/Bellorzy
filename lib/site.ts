export const site = {
  /** Set SITE_URL on the host. The fallback is the address we have today, never a domain we don't own yet. */
  url: (process.env.SITE_URL || "https://bellorzy.vercel.app").replace(/\/+$/, ""),
  email: "foundry@letscook.co.in", // change after bellorzy.com email is ready
  about: "Bellorzy is a student-founded technology organisation bringing together practical learning, open-source development and innovation.",
  // The community link. Change these two lines if it moves.
  actionLabel: "Join on WhatsApp",
  actionHref: "https://chat.whatsapp.com/Gogg1uWXakiEPFmmtQrTHL",
  /** The homepage's first button. Point it at an event when one is the most important thing. */
  hero: { text: "Explore Bellorzy", href: "#start" },
};

/** Short addresses that open part of another page. */
export const SHORT = [["/host", "/events/host"], ["/labs/projects", "/projects"], ["/company", "/about"]] as const;
