import { site } from "@/lib/site";
import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import { createAmbassadorApplication } from "@/lib/data";
import { invalid, json, rateLimited } from "@/lib/http";
import { tellAdminsOfForm } from "@/lib/notify";
import { ambassadorSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = ambassadorSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  // Counted after the check, so someone fixing a mistake is never locked out.
  if (rateLimited(req, "ambassador", 4)) return json({ ok: false, error: "Too many attempts — please wait a few minutes." }, 429);
  const { website, ...d } = parsed.data;
  if (website) return json({ ok: true });
  try {
    const row = await createAmbassadorApplication(d);
    after(async () => {
      await logActivity("ambassador.new", `Ambassador application: ${d.name} (${d.college})`, { refId: row?.id });
    });
    tellAdminsOfForm("ambassador", d.name, d.college);
    return json({ ok: true }, 201);
  } catch (err) {
    console.error("[ambassador]", err);
    return json({ ok: false, error: `Couldn't send that right now. Email ${site.email} instead.` }, 503);
  }
}
