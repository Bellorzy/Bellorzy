import { and, asc, count, desc, eq, gt, inArray, ne, sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { seedArticle, seedEvents, seedProducts, seedProjects, seedStats, seedTeam } from "./seed-data";
import type { EventItem, Product, SiteStats, TeamMember } from "./types";

/** Public reads never take the site down: on error the seed content is served. */
async function safely<T>(label: string, read: () => Promise<T | null>, fallback: T): Promise<T> {
  try {
    return (await read()) ?? fallback;
  } catch (err) {
    console.warn(`[data] ${label}: using seed content (${(err as Error).message})`);
    return fallback;
  }
}

const toEvent = (r: typeof schema.events.$inferSelect): EventItem => ({
  id: r.id, title: r.title, kind: r.kind === "partner" ? "partner" : "own", status: r.status === "upcoming" ? "upcoming" : "past",
  dateLabel: r.dateLabel, startsOn: r.startsOn, location: r.location, format: r.format, summary: r.summary,
  description: r.description, facts: r.facts, link: r.link,
});

export function getEvents(): Promise<EventItem[]> {
  return safely("events", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.events).where(eq(schema.events.published, true)).orderBy(asc(schema.events.sortOrder), desc(schema.events.startsOn));
    return rows.length ? rows.map(toEvent) : null;
  }, seedEvents);
}

export async function getEvent(id: string): Promise<EventItem | null> {
  return (await getEvents()).find((e) => e.id === id) ?? null;
}

export function getTeam(): Promise<TeamMember[]> {
  return safely("team", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.teamMembers).orderBy(asc(schema.teamMembers.sortOrder));
    return rows.length ? rows.map(({ name, role, color, photo, photoPosition }) => ({ name, role, color, photo, photoPosition })) : null;
  }, seedTeam);
}

export function getStats(): Promise<SiteStats> {
  return safely("stats", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.siteStats);
    if (!rows.length) return null;
    const stats = { ...seedStats };
    for (const { key, value } of rows) if (key in stats) stats[key as keyof SiteStats] = value;
    return stats;
  }, seedStats);
}

/* ---------------- projects ---------------- */
export type ProjectRow = typeof schema.projects.$inferSelect;
const seedProjectRows = seedProjects.map((p, i) => ({ ...p, id: `seed-${i}`, authorId: null, status: "approved", reviewNote: null, createdAt: new Date(), publishedAt: new Date() })) as ProjectRow[];

export function getProjects(): Promise<ProjectRow[]> {
  return safely("projects", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.projects).where(eq(schema.projects.status, "approved")).orderBy(desc(schema.projects.official), desc(schema.projects.publishedAt));
    return rows.length ? rows : null;
  }, seedProjectRows);
}

export async function getProject(slug: string): Promise<ProjectRow | null> {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

/* ---------------- articles ---------------- */
export type ArticleRow = typeof schema.articles.$inferSelect;
const seedArticleRow = { ...seedArticle, id: "seed", coverUrl: null, authorId: null, authorAvatar: null, status: "published", reviewNote: null, readMinutes: 2, createdAt: new Date("2026-12-28"), updatedAt: new Date("2026-12-28"), publishedAt: new Date("2026-12-28") } as ArticleRow;

export function getArticles(): Promise<ArticleRow[]> {
  return safely("articles", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.articles).where(eq(schema.articles.status, "published")).orderBy(desc(schema.articles.publishedAt)).limit(100);
    return rows.length ? rows : null;
  }, [seedArticleRow]);
}

export async function getArticle(slug: string): Promise<ArticleRow | null> {
  return safely("article", async () => {
    const db = await getDb();
    const [row] = await db.select().from(schema.articles).where(and(eq(schema.articles.slug, slug), eq(schema.articles.status, "published"))).limit(1);
    return row ?? (slug === seedArticleRow.slug ? seedArticleRow : null);
  }, slug === seedArticleRow.slug ? seedArticleRow : null);
}

/* ---------------- merch ---------------- */
const toProduct = (r: typeof schema.products.$inferSelect): Product => ({
  id: r.id, name: r.name, category: r.category as Product["category"], pricePaise: r.pricePaise, description: r.description,
  sizes: r.sizes, colors: r.colors, images: r.images, stock: r.stock,
});

export function getProducts(): Promise<Product[]> {
  return safely("products", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.products).where(eq(schema.products.active, true)).orderBy(asc(schema.products.sortOrder));
    return rows.length ? rows.map(toProduct) : null;
  }, seedProducts);
}

export async function getProduct(id: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.id === id) ?? null;
}

/* ---------------- writes from public forms ---------------- */
export async function createApplication(input: { name: string; email: string; college?: string; roles: string[]; message?: string }) {
  const db = await getDb();
  const [row] = await db.insert(schema.applications).values(input).returning({ id: schema.applications.id });
  return row;
}

export async function createMessage(input: { name: string; email: string; body: string }) {
  const db = await getDb();
  const [row] = await db.insert(schema.messages).values(input).returning({ id: schema.messages.id });
  return row;
}

export async function createEventRequest(input: typeof schema.eventRequests.$inferInsert) {
  const db = await getDb();
  const [row] = await db.insert(schema.eventRequests).values(input).returning({ id: schema.eventRequests.id });
  return row;
}

export async function createAmbassadorApplication(input: typeof schema.ambassadorApplications.$inferInsert) {
  const db = await getDb();
  const [row] = await db.insert(schema.ambassadorApplications).values(input).returning({ id: schema.ambassadorApplications.id });
  return row;
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 70) || "post";

export async function uniqueSlug(table: "articles" | "projects", base: string) {
  const db = await getDb();
  const t = table === "articles" ? schema.articles : schema.projects;
  let slug = slugify(base);
  for (let i = 2; ; i++) {
    const [hit] = await db.select({ id: t.id }).from(t).where(eq(t.slug, slug)).limit(1);
    if (!hit) return slug;
    slug = `${slugify(base)}-${i}`;
  }
}

export const readMinutes = (md: string) => Math.max(1, Math.round(md.split(/\s+/).filter(Boolean).length / 220));

/* ---------------- signed-in user's own submissions ---------------- */
export async function mySubmissions(userId: string) {
  const db = await getDb();
  const [articles, projects] = await Promise.all([
    db.select({ id: schema.articles.id, slug: schema.articles.slug, title: schema.articles.title, status: schema.articles.status, reviewNote: schema.articles.reviewNote, createdAt: schema.articles.createdAt }).from(schema.articles).where(eq(schema.articles.authorId, userId)).orderBy(desc(schema.articles.createdAt)),
    db.select({ id: schema.projects.id, slug: schema.projects.slug, title: schema.projects.title, status: schema.projects.status, reviewNote: schema.projects.reviewNote, createdAt: schema.projects.createdAt }).from(schema.projects).where(eq(schema.projects.authorId, userId)).orderBy(desc(schema.projects.createdAt)),
  ]);
  return { articles, projects };
}

/* ---------------- portal ---------------- */
export const APPLICATION_STATUSES = ["new", "reviewing", "accepted", "declined"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export async function listApplications(status?: string) {
  const db = await getDb();
  const where = status && (APPLICATION_STATUSES as readonly string[]).includes(status) ? eq(schema.applications.status, status) : undefined;
  return db.select().from(schema.applications).where(where).orderBy(desc(schema.applications.createdAt)).limit(500);
}

export async function setApplicationStatus(id: string, status: ApplicationStatus) {
  const db = await getDb();
  const [row] = await db.update(schema.applications).set({ status }).where(eq(schema.applications.id, id)).returning({ name: schema.applications.name });
  return row;
}

export async function listMessages() {
  const db = await getDb();
  return db.select().from(schema.messages).orderBy(schema.messages.handled, desc(schema.messages.createdAt)).limit(500);
}

export async function setMessageHandled(id: string, handled: boolean) {
  const db = await getDb();
  const [row] = await db.update(schema.messages).set({ handled }).where(eq(schema.messages.id, id)).returning({ name: schema.messages.name });
  return row;
}

export async function dashboardCounts(meId: string) {
  const db = await getDb();
  const n = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
  const [myTasks, newApps, pendingArticles, pendingProjects, newEventReq, newAmb, paidOrders, openMsgs, members] = await Promise.all([
    n(db.select({ n: count() }).from(schema.tasks).where(and(eq(schema.tasks.assigneeId, meId), ne(schema.tasks.status, "done")))),
    n(db.select({ n: count() }).from(schema.applications).where(eq(schema.applications.status, "new"))),
    n(db.select({ n: count() }).from(schema.articles).where(eq(schema.articles.status, "pending"))),
    n(db.select({ n: count() }).from(schema.projects).where(eq(schema.projects.status, "pending"))),
    n(db.select({ n: count() }).from(schema.eventRequests).where(eq(schema.eventRequests.status, "new"))),
    n(db.select({ n: count() }).from(schema.ambassadorApplications).where(eq(schema.ambassadorApplications.status, "applied"))),
    n(db.select({ n: count() }).from(schema.orders).where(eq(schema.orders.status, "paid"))),
    n(db.select({ n: count() }).from(schema.messages).where(eq(schema.messages.handled, false))),
    n(db.select({ n: count() }).from(schema.adminUsers).where(eq(schema.adminUsers.active, true))),
  ]);
  return { myTasks, newApps, pendingArticles, pendingProjects, newEventReq, newAmb, paidOrders, openMsgs, members };
}

export async function listMembers() {
  const db = await getDb();
  const rows = await db
    .select({ id: schema.adminUsers.id, email: schema.adminUsers.email, name: schema.adminUsers.name, role: schema.adminUsers.role, designation: schema.adminUsers.designation, active: schema.adminUsers.active, lastLoginAt: schema.adminUsers.lastLoginAt, passwordHash: schema.adminUsers.passwordHash, createdAt: schema.adminUsers.createdAt })
    .from(schema.adminUsers)
    .orderBy(asc(schema.adminUsers.createdAt));
  return rows.map(({ passwordHash, ...r }) => ({ ...r, pending: !passwordHash }));
}

export async function listTasks(filter: { assigneeId?: string; includeDone?: boolean } = {}) {
  const db = await getDb();
  const assignee = sql<string | null>`(select name from admin_users where admin_users.id = ${schema.tasks.assigneeId})`;
  const conds = [];
  if (filter.assigneeId) conds.push(eq(schema.tasks.assigneeId, filter.assigneeId));
  if (!filter.includeDone) conds.push(ne(schema.tasks.status, "done"));
  return db
    .select({ ...schemaCols(schema.tasks), assigneeName: assignee })
    .from(schema.tasks)
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(sql`case ${schema.tasks.priority} when 'high' then 0 when 'normal' then 1 else 2 end`, asc(schema.tasks.dueOn), desc(schema.tasks.createdAt))
    .limit(500);
}

function schemaCols<T extends typeof schema.tasks>(t: T) {
  return { id: t.id, title: t.title, description: t.description, assigneeId: t.assigneeId, dueOn: t.dueOn, priority: t.priority, status: t.status, createdAt: t.createdAt, doneAt: t.doneAt };
}

export async function reviewQueue() {
  const db = await getDb();
  const [articles, projects] = await Promise.all([
    db.select().from(schema.articles).where(inArray(schema.articles.status, ["pending"])).orderBy(asc(schema.articles.createdAt)),
    db.select().from(schema.projects).where(inArray(schema.projects.status, ["pending"])).orderBy(asc(schema.projects.createdAt)),
  ]);
  return { articles, projects };
}

export async function allEventsForPortal() {
  const db = await getDb();
  const [events, requests] = await Promise.all([
    db.select().from(schema.events).orderBy(asc(schema.events.sortOrder)),
    db.select().from(schema.eventRequests).orderBy(desc(schema.eventRequests.createdAt)).limit(300),
  ]);
  return { events, requests };
}

export async function listAmbassadorApps() {
  const db = await getDb();
  return db.select().from(schema.ambassadorApplications).orderBy(desc(schema.ambassadorApplications.createdAt)).limit(500);
}

export async function listOrders() {
  const db = await getDb();
  return db.select().from(schema.orders).where(ne(schema.orders.status, "created")).orderBy(desc(schema.orders.createdAt)).limit(500);
}

export async function allProductsForPortal() {
  const db = await getDb();
  return db.select().from(schema.products).orderBy(asc(schema.products.sortOrder));
}

export { gt };
