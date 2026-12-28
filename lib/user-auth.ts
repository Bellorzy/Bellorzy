import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { newToken, sha256 } from "./auth";
import { getDb, schema } from "./db";

/** Visitor accounts (people who write articles / submit projects / buy merch). Separate from Team Portal logins. */
export const USER_COOKIE = "bz_user";
const DAYS = 30;

export type SiteUser = { id: string; email: string; name: string; avatarUrl: string | null };

export const googleConfigured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const devLoginAllowed = () => process.env.NODE_ENV !== "production" && process.env.ALLOW_DEV_LOGIN === "1";

export async function getSiteUser(): Promise<SiteUser | null> {
  const token = (await cookies()).get(USER_COOKIE)?.value;
  if (!token) return null;
  try {
    const db = await getDb();
    const [row] = await db
      .select({ id: schema.users.id, email: schema.users.email, name: schema.users.name, avatarUrl: schema.users.avatarUrl })
      .from(schema.userSessions)
      .innerJoin(schema.users, eq(schema.userSessions.userId, schema.users.id))
      .where(and(eq(schema.userSessions.id, sha256(token)), gt(schema.userSessions.expiresAt, new Date()), eq(schema.users.banned, false)))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function requireSiteUser(next: string): Promise<SiteUser> {
  const u = await getSiteUser();
  if (!u) redirect(`/signin?next=${encodeURIComponent(next)}`);
  return u;
}

/** Creates or updates the user from a verified Google profile and starts a session. */
export async function signInUser(profile: { sub?: string; email: string; name: string; picture?: string | null }) {
  const db = await getDb();
  const email = profile.email.toLowerCase();
  const values = { email, name: profile.name || email.split("@")[0], avatarUrl: profile.picture ?? null, googleSub: profile.sub ?? null };
  const [user] = await db
    .insert(schema.users)
    .values(values)
    .onConflictDoUpdate({ target: schema.users.email, set: { name: values.name, avatarUrl: values.avatarUrl, ...(values.googleSub ? { googleSub: values.googleSub } : {}) } })
    .returning({ id: schema.users.id, banned: schema.users.banned });
  if (user.banned) throw new Error("This account is suspended.");
  const token = newToken();
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  await db.insert(schema.userSessions).values({ id: sha256(token), userId: user.id, expiresAt });
  (await cookies()).set(USER_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
  return user.id;
}

export async function signOutUser() {
  const jar = await cookies();
  const token = jar.get(USER_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.userSessions).where(eq(schema.userSessions.id, sha256(token)));
  }
  jar.delete(USER_COOKIE);
}

/** Only allow same-site relative redirects after sign-in. */
export const safeNext = (n: string | null | undefined) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/");
