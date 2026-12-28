import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { sendUserEmail } from "@/lib/email";
import { clientIp, json } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAuthToken } from "@/lib/user-auth";

const Body = z.object({
  email: z.string().trim().email("Enter a valid email.").max(200),
});

const GENERIC_OK = "If an account exists for that email, we've sent a password reset link.";

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (await checkRateLimit(`site_reset:ip:${ip}`, 10, 15 * 60_000)) {
    return json({ ok: false, error: "Too many requests. Please wait 15 minutes and try again." }, 429);
  }

  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch {
    return json({ ok: true, message: GENERIC_OK });
  }

  const email = parsed.email.toLowerCase();
  if (await checkRateLimit(`site_reset:email:${email}`, 3, 15 * 60_000)) {
    return json({ ok: true, message: GENERIC_OK });
  }

  const db = await getDb();
  const [user] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(and(eq(schema.users.email, email), eq(schema.users.banned, false)))
    .limit(1);

  if (user) {
    const rawToken = await createAuthToken(user.id, "reset_password", 30);
    const origin = process.env.SITE_URL || new URL(req.url).origin;
    const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(rawToken)}`;
    await sendUserEmail(
      email,
      "Reset your Bellorzy password",
      "Password reset request",
      "Click the button below to choose a new password. This single-use link expires in 30 minutes.",
      "Reset password",
      resetUrl,
    );
  }

  return json({ ok: true, message: GENERIC_OK });
}
