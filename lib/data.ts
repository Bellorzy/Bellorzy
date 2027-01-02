import { and, asc, desc, eq, gt, inArray, ne, sql, type SQL } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { cache } from "react";
import { getDb, schema } from "./db";
import { seedArticle, seedEvents, seedProducts, seedProjects, seedStats, seedTeam } from "./seed-data";
import type { Taught } from "./owl/book";
import { statusOn } from "./event-time";
import { newest } from "./portraits";
import type { EventItem, Product, SiteStats, TeamMember } from "./types";

/**
 * Public reads never take the site down.
 * Live site: the error is passed on, so Next.js keeps serving the last good copy of the page.
 * Local development and builds: the seed content is served.
 */
async function safely<T>(label: string, read: () => Promise<T | null>, fallback: T): Promise<T> {
  try {
    return (await read()) ?? fallback;
  } catch (err) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.warn(`[data] ${label}: using seed content (${(err as Error).message})`);
    return fallback;
  }
}

/** An empty table shows the seed content only in the local database. On a hosted one, empty means the team hid or removed it all. */
const orSeed = <T,>(rows: T[]): T[] | null => (rows.length || process.env.DATABASE_URL ? rows : null);

const toEvent = (r: typeof schema.events.$inferSelect): EventItem => ({
  id: r.id, title: r.title, kind: r.kind === "partner" ? "partner" : "own", status: statusOn(r),
  dateLabel: r.dateLabel, startsOn: r.startsOn, location: r.location, format: r.format, summary: r.summary,
  description: r.description, facts: r.facts, link: r.link, posterUrl: r.posterUrl,
});

export function getEvents(): Promise<EventItem[]> {
  return safely("events", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.events).where(eq(schema.events.published, true)).orderBy(asc(schema.events.sortOrder), desc(schema.events.startsOn));
    return orSeed(rows.map(toEvent));
  }, seedEvents);
}

export async function getEvent(id: string): Promise<EventItem | null> {
  return (await getEvents()).find((e) => e.id === id) ?? null;
}

export function getTeam(): Promise<TeamMember[]> {
  return safely("team", async () => {
    const db = await getDb();
    const rows = await db.select().from(schema.teamMembers).orderBy(asc(schema.teamMembers.sortOrder));
    return rows.length ? rows.map(({ name, role, color, photo, photoPosition }) => ({ name, role, color, photo: newest(photo), photoPosition })) : null;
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
    return orSeed(rows);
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
    return orSeed(rows);
  }, [seedArticleRow]);
}

export async function getArticle(slug: string): Promise<ArticleRow | null> {
  // On a hosted database, a missing post was hidden or deleted, so there is no copy to fall back to.
  const fallback = slug === seedArticleRow.slug && !process.env.DATABASE_URL ? seedArticleRow : null;
  return safely("article", async () => {
    const db = await getDb();
    const [row] = await db.select().from(schema.articles).where(and(eq(schema.articles.slug, slug), eq(schema.articles.status, "published"))).limit(1);
    return row ?? null;
  }, fallback);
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
    return orSeed(rows.map(toProduct));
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

/** An event id that is not taken, so a new event can never replace an old one. */
export async function freeEventId(title: string) {
  const db = await getDb();
  const base = slugify(title);
  for (let i = 1; ; i++) {
    const id = i === 1 ? base : `${base}-${i}`;
    const [hit] = await db.select({ id: schema.events.id }).from(schema.events).where(eq(schema.events.id, id)).limit(1);
    if (!hit) return id;
  }
}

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

/** What the team taught the owl. The page works without it, so a problem here never takes it down. */
export async function getTaught(): Promise<Taught[]> {
  try {
    const db = await getDb();
    const l = schema.owlLessons;
    return await db.select({ id: l.id, topic: l.topic, label: l.label, asks: l.asks, answer: l.answer, link: l.link }).from(l).orderBy(asc(l.id)).limit(200);
  } catch (err) {
    console.warn("[owl]", (err as Error).message);
    return [];
  }
}

export async function listOwlQuestions() {
  const db = await getDb();
  return db.select().from(schema.owlQuestions).orderBy(desc(schema.owlQuestions.createdAt)).limit(200);
}

/** All the numbers in the portal sidebar and overview, in one query. Shared by the layout and the page within a request. */
export const dashboardCounts = cache(async (meId: string) => {
  const db = await getDb();
  const n = (table: PgTable, where: SQL | undefined) => sql<number>`(select count(*)::int from ${table} where ${where})`;
  const [row] = await db.select({
    myTasks: n(schema.tasks, and(eq(schema.tasks.assigneeId, meId), ne(schema.tasks.status, "done"))),
    newApps: n(schema.applications, eq(schema.applications.status, "new")),
    pendingArticles: n(schema.articles, eq(schema.articles.status, "pending")),
    pendingEvents: n(schema.events, eq(schema.events.review, "pending")),
    pendingProjects: n(schema.projects, eq(schema.projects.status, "pending")),
    newEventReq: n(schema.eventRequests, eq(schema.eventRequests.status, "new")),
    newAmb: n(schema.ambassadorApplications, eq(schema.ambassadorApplications.status, "applied")),
    paidOrders: n(schema.orders, eq(schema.orders.status, "paid")),
    openMsgs: n(schema.messages, eq(schema.messages.handled, false)),
    members: n(schema.adminUsers, eq(schema.adminUsers.active, true)),
    owlAsked: n(schema.owlQuestions, sql`true`),
  }).from(sql`(select 1) as one`);
  return row;
});

/** Admins by position, in the same order as the public Team page. Then members, alphabetically. */
export async function listMembers() {
  const db = await getDb();
  const place = sql`(select min(t.sort_order) from team_members t where lower(t.role) = lower(${schema.adminUsers.designation}) or lower(t.name) = lower(${schema.adminUsers.name}))`;
  const rows = await db
    .select({ id: schema.adminUsers.id, email: schema.adminUsers.email, name: schema.adminUsers.name, role: schema.adminUsers.role, designation: schema.adminUsers.designation, active: schema.adminUsers.active, totpEnabled: schema.adminUsers.totpEnabled, lastLoginAt: schema.adminUsers.lastLoginAt, passwordHash: schema.adminUsers.passwordHash, createdAt: schema.adminUsers.createdAt })
    .from(schema.adminUsers)
    .orderBy(sql`${schema.adminUsers.role} <> 'admin'`, sql`case when ${schema.adminUsers.role} = 'admin' then ${place} end asc nulls last`, sql`lower(${schema.adminUsers.name})`);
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
  return { id: t.id, title: t.title, description: t.description, assigneeId: t.assigneeId, createdById: t.createdById, dueOn: t.dueOn, priority: t.priority, status: t.status, createdAt: t.createdAt, doneAt: t.doneAt };
}

export async function reviewQueue() {
  const db = await getDb();
  const [articles, projects, events] = await Promise.all([
    db.select().from(schema.articles).where(inArray(schema.articles.status, ["pending"])).orderBy(asc(schema.articles.createdAt)),
    db.select().from(schema.projects).where(inArray(schema.projects.status, ["pending"])).orderBy(asc(schema.projects.createdAt)),
    db.select({ event: schema.events, by: schema.adminUsers.name }).from(schema.events).leftJoin(schema.adminUsers, eq(schema.events.submittedById, schema.adminUsers.id)).where(eq(schema.events.review, "pending")).orderBy(asc(schema.events.createdAt)),
  ]);
  return { articles, projects, events: events.map(({ event, by }) => ({ ...event, by: by ?? "a former member" })) };
}

/** Everything that is on the site or was taken off it, newest first. */
export async function publishedForPortal() {
  const db = await getDb();
  const [posts, projects] = await Promise.all([
    db.select({ id: schema.articles.id, slug: schema.articles.slug, title: schema.articles.title, subtitle: schema.articles.subtitle, authorName: schema.articles.authorName, status: schema.articles.status, publishedAt: schema.articles.publishedAt })
      .from(schema.articles).where(inArray(schema.articles.status, ["published", "hidden"])).orderBy(desc(schema.articles.publishedAt)).limit(500),
    db.select().from(schema.projects).where(inArray(schema.projects.status, ["approved", "hidden"])).orderBy(desc(schema.projects.publishedAt)).limit(500),
  ]);
  return { posts, projects };
}

/** A post an admin can edit: one that has been published. */
export async function publishedPost(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const db = await getDb();
  const [row] = await db.select().from(schema.articles).where(and(eq(schema.articles.id, id), inArray(schema.articles.status, ["published", "hidden"]))).limit(1);
  return row;
}

/** What one team member has sent in, newest first. */
export async function myTeamSubmissions(meId: string) {
  const db = await getDb();
  const [posts, events] = await Promise.all([
    db.select().from(schema.articles).where(eq(schema.articles.teamAuthorId, meId)).orderBy(desc(schema.articles.createdAt)).limit(50),
    db.select().from(schema.events).where(eq(schema.events.submittedById, meId)).orderBy(desc(schema.events.createdAt)).limit(50),
  ]);
  return { posts, events };
}

export async function allEventsForPortal() {
  const db = await getDb();
  const [events, requests] = await Promise.all([
    db.select().from(schema.events).where(eq(schema.events.review, "approved")).orderBy(asc(schema.events.sortOrder)),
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
