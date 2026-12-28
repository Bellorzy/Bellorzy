import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { sendUserEmail } from "@/lib/email";
import { clientIp, json } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAuthToken } from "@/lib/user-auth";

const Body = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email: z.string().trim().email("Enter a valid email.").max(200),
});

const GENERIC_OK = "Check your inbox. If this email doesn't have an account yet, we've sent a link to finish creating it.";

/**
 * Sign-up never accepts a password. The password is chosen on the page the emailed link opens, so only
 * someone who can read that inbox can set it. (Storing one here would let a stranger pre-set the
 * password on someone else's email and use it after the owner verifies.)
 */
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

  const email = parsed.email.toLowerCase();
  if (await checkRateLimit(`site_signup:email:${email}`, 5, 60 * 60_000)) {
    return json({ ok: true, message: GENERIC_OK });
  }

  const db = await getDb();
  await db.insert(schema.users).values({ email, name: parsed.name, emailVerified: false }).onConflictDoNothing({ target: schema.users.email });
  const [user] = await db
    .select({ id: schema.users.id, emailVerified: schema.users.emailVerified, banned: schema.users.banned })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);

  if (user && !user.emailVerified && !user.banned) {
    const rawToken = await createAuthToken(user.id, "verify_email", 60 * 24);
    const origin = process.env.SITE_URL || new URL(req.url).origin;
    await sendUserEmail(
      email,
      "Finish creating your Bellorzy account",
      "Choose your password",
      "Click the button below to confirm this email and choose a password. The link works once and expires in 24 hours.",
      "Finish creating my account",
      `${origin}/reset-password?new=1&token=${encodeURIComponent(rawToken)}`,
    );
  }

  return json({ ok: true, message: GENERIC_OK });
}
