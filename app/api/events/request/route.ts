import { site } from "@/lib/site";
import { after } from "next/server";
import { logActivity } from "@/lib/activity";
import { ENQUIRIES } from "@/lib/enquiry";
import { createEventRequest } from "@/lib/data";
import { invalid, json, rateLimited } from "@/lib/http";
import { tellAdminsOfForm } from "@/lib/notify";
import { eventRequestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = eventRequestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return invalid(parsed.error);
  // Counted after the check, so someone fixing a mistake is never locked out.
  if (rateLimited(req, "event-request", 4)) return json({ ok: false, error: "Too many requests. Please wait a few minutes." }, 429);
  const { website, kind, place, links, details, ...rest } = parsed.data;
  if (website) return json({ ok: true });
  // The place and links go under the message, so the team sees them in the portal and the table stays as it is.
  const d = { ...rest, eventType: ENQUIRIES[kind].label as string, details: [details, place && `Where: ${place}`, links && `Links: ${links}`].filter(Boolean).join("\n\n") };
  try {
    const row = await createEventRequest(d);
    after(async () => {
      await logActivity("event.request", `${d.organisation} sent an enquiry: ${d.eventType.toLowerCase()}`, { refId: row?.id });
    });
    tellAdminsOfForm("host", d.organisation, d.name);
    return json({ ok: true }, 201);
  } catch (err) {
    console.error("[event-request]", err);
    return json({ ok: false, error: `Couldn't send that right now. Email ${site.email} instead.` }, 503);
  }
}
