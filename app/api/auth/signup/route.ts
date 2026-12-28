import { eq } from "drizzle-orm";
import { z } from "zod";
import { hashPassword, passwordProblem } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { sendUserEmail } from "@/lib/email";
import { clientIp, json } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAuthToken } from "@/lib/user-auth";

const Body = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email.").max(200),
  password: z.string().min(10, "Use at least 10 characters.").max(200),
});

const GENERIC_OK = "If this email is available, we've sent a verification link. Check your inbox before logging in.";

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (await checkRateLimit(`site_signup:ip:${ip}`, 10, 60 * 60_000)) {
    return json({ ok: false, error: "Too many sign-up attempts. Try again later." }, 429);
  }

  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch (err) {
    const msg = err instanceof z.ZodError ? err.issues[0]?.message : "Please check the form.";
    return json({ ok: false, error: msg || "Please check the form." }, 400);
  }

  const pwIssue = passwordProblem(parsed.password);
  if (pwIssue) return json({ ok: false, error: pwIssue }, 400);

  const email = parsed.email.toLowerCase();
  if (await checkRateLimit(`site_signup:email:${email}`, 5, 60 * 60_000)) {
    return json({ ok: true, message: GENERIC_OK });
  }

  const db = await getDb();
  const [existing] = await db
    .select({ id: schema.users.id, emailVerified: schema.users.emailVerified, passwordHash: schema.users.passwordHash })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);

  let userId: string | null = null;
  if (!existing) {
    const [created] = await db
      .insert(schema.users)
      .values({
        email,
        name: parsed.name,
        passwordHash: await hashPassword(parsed.password),
        emailVerified: false,
      })
      .returning({ id: schema.users.id });
    userId = created.id;
  } else if (!existing.emailVerified && existing.passwordHash) {
    // Allow re-sending verification for an unverified email account without leaking existence.
    userId = existing.id;
  }

  if (userId) {
    const rawToken = await createAuthToken(userId, "verify_email", 60 * 24);
    const origin = process.env.SITE_URL || new URL(req.url).origin;
    const verifyUrl = `${origin}/api/auth/verify?token=${encodeURIComponent(rawToken)}`;
    await sendUserEmail(
      email,
      "Verify your Bellorzy email",
      "Confirm your email address",
      "Click the button below to verify your email and activate your Bellorzy account. This link expires in 24 hours.",
      "Verify email",
      verifyUrl,
    );
  }

  return json({ ok: true, message: GENERIC_OK });
}
