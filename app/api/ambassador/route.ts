import { site } from "@/lib/site";
import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import { createAmbassadorApplication } from "@/lib/data";
import { notifyTeam } from "@/lib/email";
import { invalid, json, rateLimited } from "@/lib/http";
import { ambassadorSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (rateLimited(req, "ambassador", 4)) return json({ ok: false, error: "Too many attempts — please wait a few minutes." }, 429);
  const parsed = ambassadorSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  const { website, ...d } = parsed.data;
  if (website) return json({ ok: true });
  try {
    const row = await createAmbassadorApplication(d);
    after(async () => {
      await logActivity("ambassador.new", `Ambassador application: ${d.name} (${d.college})`, { refId: row?.id });
      await notifyTeam(`Ambassador application: ${d.name}`, [["Name", d.name], ["Email", d.email], ["Phone", d.phone], ["College", d.college], ["City / year", `${d.city || "—"} · ${d.year || "—"}`], ["Why", d.why], ["Links", d.links || "—"]], d.email);
    });
    return json({ ok: true }, 201);
  } catch (err) {
    console.error("[ambassador]", err);
    return json({ ok: false, error: `Couldn't send that right now. Email ${site.email} instead.` }, 503);
  }
}
