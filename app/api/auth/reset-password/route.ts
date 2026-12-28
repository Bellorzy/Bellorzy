import { eq } from "drizzle-orm";
import { z } from "zod";
import { hashPassword, passwordProblem } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { clientIp, json } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { consumeAuthToken } from "@/lib/user-auth";

const Body = z.object({
  token: z.string().min(10).max(200),
  password: z.string().min(10, "Use at least 10 characters.").max(200),
});

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (await checkRateLimit(`site_reset_confirm:ip:${ip}`, 15, 15 * 60_000)) {
    return json({ ok: false, error: "Too many attempts. Please wait 15 minutes and try again." }, 429);
  }

  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch (err) {
    const msg = err instanceof z.ZodError ? err.issues[0]?.message : "Invalid request.";
    return json({ ok: false, error: msg || "Invalid request." }, 400);
  }

  const pwIssue = passwordProblem(parsed.password);
  if (pwIssue) return json({ ok: false, error: pwIssue }, 400);

  // The same page finishes a new account (verify_email) and resets an old password (reset_password).
  const userId = (await consumeAuthToken(parsed.token, "reset_password")) ?? (await consumeAuthToken(parsed.token, "verify_email"));
  if (!userId) {
    return json({ ok: false, error: "That link is invalid or has expired. Request a new one." }, 400);
  }

  const db = await getDb();
  await db
    .update(schema.users)
    .set({ passwordHash: await hashPassword(parsed.password), emailVerified: true, emailVerifiedAt: new Date() })
    .where(eq(schema.users.id, userId));
  // Revoke all existing sessions so any compromised session is immediately logged out.
  await db.delete(schema.userSessions).where(eq(schema.userSessions.userId, userId));

  return json({ ok: true, message: "Your password is saved. You can now log in." });
}
