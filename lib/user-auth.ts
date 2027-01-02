import { and, eq, gt, isNull } from "drizzle-orm";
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
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return u;
}

/** Issues a new user session cookie and rotates (deletes) any previous session token. */
export async function createUserSession(userId: string) {
  const jar = await cookies();
  const prevToken = jar.get(USER_COOKIE)?.value;
  const token = newToken();
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  const db = await getDb();
  if (prevToken) {
    await db.delete(schema.userSessions).where(eq(schema.userSessions.id, sha256(prevToken)));
  }
  await db.insert(schema.userSessions).values({ id: sha256(token), userId, expiresAt });
  jar.set(USER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Creates a single-use, expiring auth token (only its SHA-256 hash is stored). */
export async function createAuthToken(userId: string, purpose: "verify_email" | "reset_password", ttlMinutes: number): Promise<string> {
  const db = await getDb();
  // Invalidate any previous unused tokens for the same user + purpose.
  await db
    .update(schema.authTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(schema.authTokens.userId, userId), eq(schema.authTokens.purpose, purpose), isNull(schema.authTokens.usedAt)));
  const raw = newToken();
  const expiresAt = new Date(Date.now() + ttlMinutes * 60_000);
  await db.insert(schema.authTokens).values({ id: sha256(raw), userId, purpose, expiresAt });
  return raw;
}

/** Atomically consumes a single-use, unexpired token; returns userId or null. */
export async function consumeAuthToken(raw: string, purpose: "verify_email" | "reset_password"): Promise<string | null> {
  if (!raw) return null;
  const now = new Date();
  const db = await getDb();
  const [row] = await db
    .update(schema.authTokens)
    .set({ usedAt: now })
    .where(
      and(
        eq(schema.authTokens.id, sha256(raw)),
        eq(schema.authTokens.purpose, purpose),
        isNull(schema.authTokens.usedAt),
        gt(schema.authTokens.expiresAt, now),
      ),
    )
    .returning({ userId: schema.authTokens.userId });
  return row?.userId ?? null;
}

/** Creates or updates the user from a verified Google profile and starts a rotated session. */
export async function signInUser(profile: { sub?: string; email: string; name: string; picture?: string | null }) {
  const db = await getDb();
  const email = profile.email.toLowerCase();
  const now = new Date();
  const values = {
    email,
    name: profile.name || email.split("@")[0],
    avatarUrl: profile.picture ?? null,
    googleSub: profile.sub ?? null,
    emailVerified: true,
    emailVerifiedAt: now,
  };
  // Anything set before the email was proven (a password, a session) may belong to someone else, so drop it.
  const [before] = await db.select({ id: schema.users.id, emailVerified: schema.users.emailVerified }).from(schema.users).where(eq(schema.users.email, email)).limit(1);
  const unproven = before && !before.emailVerified;
  if (unproven) await db.delete(schema.userSessions).where(eq(schema.userSessions.userId, before.id));
  const [user] = await db
    .insert(schema.users)
    .values(values)
    .onConflictDoUpdate({
      target: schema.users.email,
      set: {
        name: values.name,
        avatarUrl: values.avatarUrl,
        emailVerified: true,
        emailVerifiedAt: now,
        ...(unproven ? { passwordHash: null } : {}),
        ...(values.googleSub ? { googleSub: values.googleSub } : {}),
      },
    })
    .returning({ id: schema.users.id, banned: schema.users.banned });
  if (user.banned) throw new Error("This account is suspended.");
  await createUserSession(user.id);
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
/** Only a path on this site. Browsers read a backslash as a slash, so "/\\evil.com" would leave the site. */
export const safeNext = (n: string | null | undefined) => (n && /^\/(?![/\\])/.test(n) && !/[\\\s\u0000-\u001f]/.test(n) ? n : "/");
