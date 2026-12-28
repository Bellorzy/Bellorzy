import { eq } from "drizzle-orm";
import { z } from "zod";
import { verifyPassword } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { clientIp, json } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { createUserSession, safeNext } from "@/lib/user-auth";

const Body = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
});

const GENERIC_ERR = "Invalid email or password.";

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch {
    return json({ ok: false, error: GENERIC_ERR }, 400);
  }
  const email = parsed.email.toLowerCase();
  if (
    (await checkRateLimit(`site_login:ip:${ip}`, 15, 15 * 60_000)) ||
    (await checkRateLimit(`site_login:email:${email}`, 8, 15 * 60_000))
  ) {
    return json({ ok: false, error: "Too many attempts. Please wait 15 minutes and try again." }, 429);
  }

  const db = await getDb();
  const [user] = await db
    .select({
      id: schema.users.id,
      passwordHash: schema.users.passwordHash,
      emailVerified: schema.users.emailVerified,
      banned: schema.users.banned,
    })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);

  if (!user || user.banned || !(await verifyPassword(parsed.password, user.passwordHash))) {
    return json({ ok: false, error: GENERIC_ERR }, 401);
  }

  if (!user.emailVerified) {
    return json({ ok: false, error: "Please verify your email before logging in. Check your inbox for the verification link." }, 403);
  }

  await createUserSession(user.id);
  return json({ ok: true, redirectTo: safeNext(parsed.next) });
}
