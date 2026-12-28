import { cleanupExpiredSessions } from "@/lib/auth";
import { json } from "@/lib/http";

/**
 * Deletes expired rows from sessions, user_sessions, auth_tokens, and rate_limits.
 * Call this from Vercel Cron / Supabase / system cron with `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
      return json({ ok: false, error: "Unauthorized" }, 401);
    }
  }
  await cleanupExpiredSessions();
  return json({ ok: true, cleanedAt: new Date().toISOString() });
}
