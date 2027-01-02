import { getArticles, getEvents, getProducts, getProjects, getTeam } from "@/lib/data";
import type { Entry } from "@/lib/find";
import { QUESTIONS, STATIC } from "@/lib/pages";
import { showcaseOf } from "@/lib/showcase";

/** What the search knows: public pages only. Things that are hidden or waiting for review are not in these lists. */
export const dynamic = "force-static";
export const revalidate = 300;

export async function GET() {
  const [events, articles, projects, products, team] = await Promise.all([getEvents(), getArticles(), getProjects(), getProducts(), getTeam()]);
  const helpers = (showcaseOf("codeorbit")?.contributors ?? []).filter((n) => !team.some((m) => m.name === n));
  const list: Entry[] = [
    ...STATIC,
    ...events.map((e) => ({ t: e.title, d: `${e.dateLabel}. ${e.summary}`, h: `/events/${e.id}`, c: "Events", k: `${e.location} ${e.format} ${e.kind === "own" ? "workshop" : "hackathon"}` })),
    ...projects.map((p) => ({ t: showcaseOf(p.slug) ? `Inside ${p.title}` : p.title, d: showcaseOf(p.slug) ? "How it is built, and where to help." : p.tagline, h: `/projects/${p.slug}`, c: "Projects", k: `${p.tags.join(" ")} ${p.authorName} code` })),
    ...articles.map((a) => ({ t: a.title, d: a.subtitle || `By ${a.authorName}`, h: `/articles/${a.slug}`, c: "Articles", k: `${a.tags.join(" ")} ${a.authorName}` })),
    ...products.map((p) => ({ t: p.name, d: p.description, h: `/merch/${p.id}`, c: "Merch", k: p.category })),
    // Only the names and roles that are already on our team and contributor pages.
    ...team.map((m) => ({ t: m.name, d: m.role, h: "/team", c: "The Foundry" })),
    ...helpers.map((n) => ({ t: n, d: "Contributor to CodeOrbit", h: "/labs/contributors", c: "Labs" })),
    ...QUESTIONS,
  ];
  return Response.json(list);
}
