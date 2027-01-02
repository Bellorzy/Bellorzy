export const site = {
  /** Set SITE_URL on the host. The fallback is the address we have today, never a domain we don't own yet. */
  url: (process.env.SITE_URL || "https://bellorzy.vercel.app").replace(/\/+$/, ""),
  /** Our one public address today. Change it here and every page follows. Never put an address here that nobody reads. */
  email: "foundry@letscook.co.in",
  about: "Bellorzy is a student-founded technology organisation bringing together software development, practical learning and open-source innovation.",
  // The community link. Change these two lines if it moves.
  actionLabel: "Join on WhatsApp",
  actionHref: "https://chat.whatsapp.com/Gogg1uWXakiEPFmmtQrTHL",
  /** The homepage's first button. Point it at an event when one is the most important thing. */
  hero: { text: "Explore Bellorzy", href: "#start" },
};

/** Short addresses that open part of another page. */
export const SHORT = [["/host", "/events/host"], ["/labs/projects", "/projects"], ["/company", "/about"]] as const;
