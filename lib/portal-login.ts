import { randomInt } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { logActivity } from "./activity";
import { createSession, setPendingTwoFa, sha256 } from "./auth";
import { getDb, schema } from "./db";

/** Who may enter the Team Portal: active rows in admin_users. Used by every way of signing in. */
export async function findTeamMember(email: string) {
  const db = await getDb();
  const [user] = await db
    .select()
    .from(schema.adminUsers)
    .where(and(eq(schema.adminUsers.email, email.trim().toLowerCase()), eq(schema.adminUsers.active, true)))
    .limit(1);
  return user ?? null;
}

/** Starts the session, or asks for the authenticator code first. Returns the page to go to. */
export async function finishPortalLogin(user: typeof schema.adminUsers.$inferSelect, how: string): Promise<string> {
  if (user.totpEnabled && user.totpSecret) {
    await setPendingTwoFa(user.id);
    return "/portal/login?step=2fa";
  }
  await createSession(user.id);
  const db = await getDb();
  await db.update(schema.adminUsers).set({ lastLoginAt: new Date() }).where(eq(schema.adminUsers.id, user.id));
  await logActivity("auth.login", `${user.name} signed in with ${how}`, { actorId: user.id });
  return "/portal";
}

const CODE_MINUTES = 10;
const MAX_TRIES = 5;
const hashCode = (userId: string, code: string) => sha256(`portal:${userId}:${code}`);

export async function createPortalCode(userId: string): Promise<string> {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const fresh = { codeHash: hashCode(userId, code), attempts: 0, expiresAt: new Date(Date.now() + CODE_MINUTES * 60_000) };
  const db = await getDb();
  await db.insert(schema.portalCodes).values({ userId, ...fresh }).onConflictDoUpdate({ target: schema.portalCodes.userId, set: fresh });
  return code;
}

/** True once for the right code. Counts the try before comparing, so parallel guesses can't exceed the limit. */
export async function usePortalCode(userId: string, code: string): Promise<boolean> {
  const db = await getDb();
  const [row] = await db
    .update(schema.portalCodes)
    .set({ attempts: sql`${schema.portalCodes.attempts} + 1` })
    .where(and(eq(schema.portalCodes.userId, userId), gt(schema.portalCodes.expiresAt, new Date()), lt(schema.portalCodes.attempts, MAX_TRIES)))
    .returning({ codeHash: schema.portalCodes.codeHash });
  if (!row || row.codeHash !== hashCode(userId, code)) return false;
  const used = await db
    .delete(schema.portalCodes)
    .where(and(eq(schema.portalCodes.userId, userId), eq(schema.portalCodes.codeHash, row.codeHash)))
    .returning({ userId: schema.portalCodes.userId });
  return used.length === 1;
}
