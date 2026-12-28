import { and, eq } from "drizzle-orm";
import { after } from "next/server";
import { getDb, schema } from "./db";
import { sendNotice } from "./email";

type Kind = "post" | "project" | "event";
const A = { post: "a post", project: "a project", event: "an event" } as const;
const PLACE = { post: "#articles", project: "#projects", event: "#events" } as const;

/** Emails every admin that something is waiting for them. Runs after the response, so nobody waits for the mail server. */
export function tellAdmins(by: string, kind: Kind, title: string) {
  after(async () => {
    const db = await getDb();
    const admins = await db.select({ email: schema.adminUsers.email }).from(schema.adminUsers).where(and(eq(schema.adminUsers.role, "admin"), eq(schema.adminUsers.active, true)));
    await sendNotice(admins.map((a) => a.email), {
      subject: `${by} sent in ${A[kind]}: ${title}`, heading: title,
      body: `${by} sent in this ${kind}. It goes live once an admin approves it.`,
      button: "Review it", path: `/portal/review${PLACE[kind]}`,
    });
  });
}

/** Whose something is: a team member, or a visitor with an account. */
export type Owner = { teamId?: string | null; userId?: string | null };

/**
 * Emails the owner about something they would want to know or act on: a decision, a removal, a new task.
 * Small changes get no email, because too many would land in spam and hide the ones that matter. Nobody is emailed about their own clicks.
 * Visitors are written to only at an address they have proven is theirs.
 */
export function tellOwner(owner: Owner, adminId: string, notice: { subject: string; heading: string; body: string; button?: string; path?: string }) {
  if ((!owner.teamId && !owner.userId) || owner.teamId === adminId) return;
  after(async () => {
    const db = await getDb();
    const [to] = owner.teamId
      ? await db.select({ email: schema.adminUsers.email }).from(schema.adminUsers).where(and(eq(schema.adminUsers.id, owner.teamId), eq(schema.adminUsers.active, true))).limit(1)
      : await db.select({ email: schema.users.email }).from(schema.users).where(and(eq(schema.users.id, owner.userId!), eq(schema.users.emailVerified, true), eq(schema.users.banned, false))).limit(1);
    const home = owner.teamId ? { button: "Open the portal", path: "/portal" } : { button: "Open your account", path: "/account" };
    if (to) await sendNotice([to.email], { ...home, ...notice });
  });
}
