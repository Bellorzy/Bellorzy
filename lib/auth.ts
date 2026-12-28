import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { and, eq, gt, isNotNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, schema } from "./db";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
export const SESSION_COOKIE = "bz_session";
const SESSION_DAYS = 14;
const INVITE_DAYS = 7;

export type AdminUser = { id: string; email: string; name: string; role: "admin" | "member"; designation: string | null };

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password.normalize("NFKC"), salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const [algo, saltB64, hashB64] = stored.split("$");
  if (algo !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "Use at least 10 characters.";
  if (pw.length > 200) return "That password is too long.";
  if (!/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) return "Mix letters and numbers.";
  return null;
}

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const db = await getDb();
  await db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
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

/** The signed-in team member, or null. */
export async function getUser(): Promise<AdminUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({ id: schema.adminUsers.id, email: schema.adminUsers.email, name: schema.adminUsers.name, role: schema.adminUsers.role, designation: schema.adminUsers.designation })
    .from(schema.sessions)
    .innerJoin(schema.adminUsers, eq(schema.sessions.userId, schema.adminUsers.id))
    .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, new Date()), eq(schema.adminUsers.active, true)))
    .limit(1);
  return row ? { ...row, role: row.role === "admin" ? "admin" : "member" } : null;
}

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
