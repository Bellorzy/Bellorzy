import { and, desc, eq, ne, notLike } from "drizzle-orm";
import { getDb, schema } from "./db";

export type ActivityType =
  | "application.new" | "application.status"
  | "message.new" | "message.handled"
  | "auth.login" | "auth.password" | "auth.2fa"
  | "member.invited" | "member.joined" | "member.deactivated"
  | "event.request" | "ambassador.new" | "ambassador.status"
  | "project.submitted" | "article.submitted" | "review.decision"
  | "order.paid" | "order.status" | "task.created" | "task.status" | "content.updated";

/** Records an event. Never throws: logging must not break the action that triggered it. */
export async function logActivity(type: ActivityType, summary: string, opts: { actorId?: string; refId?: string } = {}) {
  try {
    const db = await getDb();
    await db.insert(schema.activity).values({ type, summary, actorId: opts.actorId, refId: opts.refId });
  } catch (err) {
    console.warn("[activity]", (err as Error).message);
  }
}

/**
 * What the team has done lately. Sign-ins are left out: they drown everything else.
 * Order entries name the buyer, so only admins get them.
 */
export async function recentActivity(limit: number, withOrders: boolean) {
  const db = await getDb();
  return db
    .select({ id: schema.activity.id, type: schema.activity.type, summary: schema.activity.summary, createdAt: schema.activity.createdAt, actor: schema.adminUsers.name })
    .from(schema.activity)
    .leftJoin(schema.adminUsers, eq(schema.activity.actorId, schema.adminUsers.id))
    .where(and(ne(schema.activity.type, "auth.login"), withOrders ? undefined : notLike(schema.activity.type, "order.%")))
    .orderBy(desc(schema.activity.createdAt))
    .limit(limit);
}
