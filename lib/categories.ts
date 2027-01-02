/** Article categories. An article joins one through its tags. A category with no article has no page and no link. */
export const CATEGORIES = [
  { slug: "engineering", name: "Engineering", lead: "How things were built, and what broke.", tags: ["engineering", "code", "git", "github", "web", "javascript", "python", "open source", "open-source", "codeorbit"] },
  { slug: "technology", name: "Technology", lead: "Ideas explained in plain words.", tags: ["technology", "ai", "tools", "explainer", "cloud", "data"] },
  { slug: "experiences", name: "Experiences", lead: "Hackathons, workshops and first attempts.", tags: ["experience", "experiences", "hackathon", "hackathons", "workshop", "learning", "beginners", "career"] },
  { slug: "company", name: "Company stories", lead: "News and stories from Bellorzy.", tags: ["company", "community", "bellorzy", "announcement", "news", "story"] },
];
type Tagged = { tags: string[] };
export const inCategory = <T extends Tagged>(slug: string, all: T[]) => { const c = CATEGORIES.find((x) => x.slug === slug); return c ? all.filter((a) => a.tags.some((t) => c.tags.includes(t.toLowerCase()))) : []; };
/** Categories are only worth choosing between when there are at least two. */
export const openCategories = (all: Tagged[]) => { const open = CATEGORIES.filter((c) => inCategory(c.slug, all).length); return open.length > 1 ? open : []; };
