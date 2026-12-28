import { createHash, createHmac, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { and, eq, gt, isNotNull, lt, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb, schema } from "./db";

const SCRYPT_N = 32768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_MAXMEM = 64 * 1024 * 1024;
const SCRYPT_KEYLEN = 64;

const scryptAsync = (pw: string, salt: Buffer, keylen: number, opts?: { N: number; r: number; p: number; maxmem: number }) =>
  new Promise<Buffer>((resolve, reject) => {
    const cb = (err: Error | null, derived: Buffer) => (err ? reject(err) : resolve(derived));
    if (opts) _scrypt(pw, salt, keylen, opts, cb);
    else _scrypt(pw, salt, keylen, cb);
  });

export const SESSION_COOKIE = "bz_session";
export const TWO_FA_COOKIE = "bz_2fa";
const SESSION_DAYS = 14;
const INVITE_DAYS = 7;

export type AdminUser = { id: string; email: string; name: string; role: "admin" | "member"; designation: string | null; totpEnabled: boolean };

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password.normalize("NFKC"), salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: SCRYPT_MAXMEM,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts[0] !== "scrypt") return false;
  let expected: Buffer;
  let actual: Buffer;
  if (parts.length === 6) {
    const [, nStr, rStr, pStr, saltB64, hashB64] = parts;
    const N = Number(nStr);
    const r = Number(rStr);
    const p = Number(pStr);
    if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !saltB64 || !hashB64) return false;
    expected = Buffer.from(hashB64, "base64");
    actual = await scryptAsync(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, {
      N,
      r,
      p,
      maxmem: Math.max(SCRYPT_MAXMEM, 256 * N * r),
    });
  } else if (parts.length === 3) {
    // Backward-compatible verification for legacy scrypt$salt$hash records.
    const [, saltB64, hashB64] = parts;
    if (!saltB64 || !hashB64) return false;
    expected = Buffer.from(hashB64, "base64");
    actual = await scryptAsync(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length);
  } else {
    return false;
  }
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}

export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (pw.length > 200) return "That password is too long.";
  if (!/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) return "Mix letters and numbers.";
  return null;
}

/** Issues a new session token and rotates (deletes) any existing session cookie for this browser. */
export async function createSession(userId: string) {
  const jar = await cookies();
  const prevToken = jar.get(SESSION_COOKIE)?.value;
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const db = await getDb();
  if (prevToken) {
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(prevToken)));
  }
  await db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt });
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Delete all sessions for a team member (e.g. after a password change or privilege change). */
export async function revokeAllAdminSessions(userId: string) {
  const db = await getDb();
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
}

/** Clean up expired sessions, used/expired auth tokens, and expired rate limit buckets. */
export async function cleanupExpiredSessions() {
  const now = new Date();
  const db = await getDb();
  await Promise.all([
    db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, now)),
    db.delete(schema.userSessions).where(lt(schema.userSessions.expiresAt, now)),
    db.delete(schema.authTokens).where(or(lt(schema.authTokens.expiresAt, now), isNotNull(schema.authTokens.usedAt))),
    db.delete(schema.rateLimits).where(lt(schema.rateLimits.resetAt, now)),
  ]);
}

function twoFaSecret() {
  return process.env.AUTH_SECRET || process.env.GOOGLE_CLIENT_SECRET || process.env.DATABASE_URL || "bellorzy-dev-2fa-secret";
}

function signTwoFaPayload(payload: string): string {
  return createHmac("sha256", twoFaSecret()).update(payload).digest("base64url");
}

/** Set a short-lived signed cookie while waiting for a portal user to enter their 2FA TOTP code. */
export async function setPendingTwoFa(userId: string) {
  const exp = Date.now() + 5 * 60_000;
  const payload = `${userId}.${exp}`;
  const value = `${payload}.${signTwoFaPayload(payload)}`;
  (await cookies()).set(TWO_FA_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/portal",
    maxAge: 300,
  });
}

/** Returns the pending admin userId if the 2FA challenge cookie is valid and unexpired. */
export async function getPendingTwoFa(): Promise<string | null> {
  const raw = (await cookies()).get(TWO_FA_COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [userId, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!userId || !Number.isFinite(exp) || Date.now() > exp) return null;
  const expected = signTwoFaPayload(`${userId}.${expStr}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

export async function clearPendingTwoFa() {
  (await cookies()).delete({ name: TWO_FA_COOKIE, path: "/portal" });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  }
  jar.delete(SESSION_COOKIE);
}

/** The signed-in team member, or null. Looked up once per page load, however many components ask. */
export const getUser = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      id: schema.adminUsers.id,
      email: schema.adminUsers.email,
      name: schema.adminUsers.name,
      role: schema.adminUsers.role,
      designation: schema.adminUsers.designation,
      totpEnabled: schema.adminUsers.totpEnabled,
    })
    .from(schema.sessions)
    .innerJoin(schema.adminUsers, eq(schema.sessions.userId, schema.adminUsers.id))
    .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, new Date()), eq(schema.adminUsers.active, true)))
    .limit(1);
  return row ? { ...row, role: row.role === "admin" ? "admin" : "member" } : null;
});

export async function requireUser(): Promise<AdminUser> {
  const user = await getUser();
  if (!user) redirect("/portal/login");
  return user;
}

export async function requireAdmin(): Promise<AdminUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/portal?error=admins-only");
  return user;
}

/** Creates (or refreshes) an invite; returns the raw token to put in the link. */
export async function createInvite(email: string, name: string, role: "admin" | "member") {
  const token = newToken();
  const db = await getDb();
  const values = { email: email.toLowerCase().trim(), name: name.trim(), role, inviteTokenHash: sha256(token), inviteExpiresAt: new Date(Date.now() + INVITE_DAYS * 864e5) };
  await db
    .insert(schema.adminUsers)
    .values(values)
    .onConflictDoUpdate({ target: schema.adminUsers.email, set: { name: values.name, role, inviteTokenHash: values.inviteTokenHash, inviteExpiresAt: values.inviteExpiresAt, active: true } });
  return token;
}

export async function findInvite(token: string) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.adminUsers)
    .where(and(eq(schema.adminUsers.inviteTokenHash, sha256(token)), isNotNull(schema.adminUsers.inviteExpiresAt), gt(schema.adminUsers.inviteExpiresAt, new Date())))
    .limit(1);
  return row ?? null;
}
