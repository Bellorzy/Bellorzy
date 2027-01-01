import { getDb, schema } from "@/lib/db";
import { clientIp, json } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";

/** A question the owl could not answer, sent by the visitor on purpose. Only the question is stored. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim().replace(/\s+/g, " ") : "";
  if (question.length < 3 || question.length > 140) return json({ ok: false }, 400);
  const slow = (await checkRateLimit(`owl:${clientIp(req.headers)}`, 5, 10 * 60_000)) || (await checkRateLimit("owl:all", 200, 24 * 60 * 60_000));
  if (slow) return json({ ok: false }, 429);
  try {
    await (await getDb()).insert(schema.owlQuestions).values({ question });
    return json({ ok: true }, 201);
  } catch (err) {
    console.error("[owl]", err);
    return json({ ok: false }, 503);
  }
}
