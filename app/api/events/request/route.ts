import { site } from "@/lib/site";
import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import { createEventRequest } from "@/lib/data";
import { notifyTeam } from "@/lib/email";
import { invalid, json, rateLimited } from "@/lib/http";
import { eventRequestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (rateLimited(req, "event-request", 4)) return json({ ok: false, error: "Too many requests — please wait a few minutes." }, 429);
  const parsed = eventRequestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  const { website, ...d } = parsed.data;
  if (website) return json({ ok: true });
  try {
    const row = await createEventRequest(d);
    after(async () => {
      await logActivity("event.request", `${d.organisation} wants to host a ${d.eventType.toLowerCase()}`, { refId: row?.id });
      await notifyTeam(`Host request: ${d.organisation}`, [["Organisation", d.organisation], ["Contact", `${d.name} · ${d.email} ${d.phone}`], ["Type", d.eventType], ["When", d.preferredDate || "—"], ["Audience", d.audience || "—"], ["Details", d.details]], d.email);
    });
    return json({ ok: true }, 201);
  } catch (err) {
    console.error("[event-request]", err);
    return json({ ok: false, error: `Couldn't send that right now. Email ${site.email} instead.` }, 503);
  }
}
