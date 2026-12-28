import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import { readMinutes, uniqueSlug } from "@/lib/data";
import { getDb, schema } from "@/lib/db";
import { notifyTeam } from "@/lib/email";
import { invalid, json, rateLimited } from "@/lib/http";
import { getSiteUser } from "@/lib/user-auth";
import { articleSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const user = await getSiteUser();
  if (!user) return json({ ok: false, error: "Please sign in first." }, 401);
  if (rateLimited(req, `article:${user.id}`, 5, 24 * 3600_000)) return json({ ok: false, error: "That's a lot of articles for one day — try again tomorrow." }, 429);
  const parsed = articleSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;
  try {
    const db = await getDb();
    const slug = await uniqueSlug("articles", d.title);
    const [row] = await db.insert(schema.articles).values({
      slug, title: d.title, subtitle: d.subtitle, body: d.body, coverUrl: d.coverUrl || null, tags: d.tags,
      authorId: user.id, authorName: user.name, authorAvatar: user.avatarUrl, byTeam: false, status: "pending", readMinutes: readMinutes(d.body),
    }).returning({ id: schema.articles.id });
    after(async () => {
      await logActivity("article.submitted", `${user.name} submitted the article "${d.title}"`, { refId: row.id });
      await notifyTeam(`Article to review: ${d.title}`, [["By", `${user.name} · ${user.email}`], ["Subtitle", d.subtitle || "—"], ["Length", `${readMinutes(d.body)} min read`], ["Review", "Team Portal → Review queue"]], user.email);
    });
    return json({ ok: true, slug }, 201);
  } catch (err) {
    console.error("[submit/article]", err);
    return json({ ok: false, error: "Couldn't save that right now. Try again in a minute." }, 503);
  }
}
