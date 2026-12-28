import { site } from "@/lib/site";
import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import { createApplication } from "@/lib/data";
import { notifyTeam } from "@/lib/email";
import { invalid, json, rateLimited } from "@/lib/http";
import { applicationSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (rateLimited(req, "join")) return json({ ok: false, error: "Too many tries — please wait a few minutes." }, 429);
  const parsed = applicationSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  const { website, ...data } = parsed.data;
  if (website) return json({ ok: true }); // honeypot filled: pretend success, store nothing
  try {
    const row = await createApplication(data);
    after(async () => {
      await logActivity("application.new", `${data.name} applied${data.roles.length ? ` (${data.roles.join(", ")})` : ""}`, { refId: row?.id });
      await notifyTeam(`New core-team application: ${data.name}`, [
        ["Name", data.name], ["Email", data.email], ["College", data.college ?? ""], ["Roles", data.roles.join(", ")], ["Why", data.message ?? ""],
      ], data.email);
    });
    return json({ ok: true, id: row?.id }, 201);
  } catch (err) {
    console.error("[join]", err);
    return json({ ok: false, error: `Couldn't save that right now. Email ${site.email} instead.` }, 503);
  }
}
