import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import { uniqueSlug } from "@/lib/data";
import { getDb, schema } from "@/lib/db";
import { notifyTeam } from "@/lib/email";
import { invalid, json, rateLimited } from "@/lib/http";
import { getSiteUser } from "@/lib/user-auth";
import { projectSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const user = await getSiteUser();
  if (!user) return json({ ok: false, error: "Please sign in first." }, 401);
  if (rateLimited(req, `project:${user.id}`, 5, 24 * 3600_000)) return json({ ok: false, error: "That's a lot of projects for one day — try again tomorrow." }, 429);
  const parsed = projectSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;
  try {
    const db = await getDb();
    const slug = await uniqueSlug("projects", d.title);
    const [row] = await db.insert(schema.projects).values({
      slug, title: d.title, tagline: d.tagline, description: d.description, url: d.url || null, repoUrl: d.repoUrl || null,
      tags: d.tags, authorId: user.id, authorName: user.name, status: "pending",
    }).returning({ id: schema.projects.id });
    after(async () => {
      await logActivity("project.submitted", `${user.name} submitted the project "${d.title}"`, { refId: row.id });
      await notifyTeam(`Project to review: ${d.title}`, [["By", `${user.name} · ${user.email}`], ["Tagline", d.tagline], ["Repo", d.repoUrl || "—"], ["Review", "Team Portal → Review queue"]], user.email);
    });
    return json({ ok: true, slug }, 201);
  } catch (err) {
    console.error("[submit/project]", err);
    return json({ ok: false, error: "Couldn't save that right now. Try again in a minute." }, 503);
  }
}
