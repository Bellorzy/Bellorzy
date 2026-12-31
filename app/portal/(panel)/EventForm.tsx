import type { allEventsForPortal } from "@/lib/data";
import { saveEvent, submitEvent } from "../actions";
import { Save } from "./controls";

export type PortalEvent = Awaited<ReturnType<typeof allEventsForPortal>>["events"][number];

/** Admins save to the site. Members (`send`) send it in for approval, so they don't get the two site settings. */
export function EventForm({ e, send }: { e?: PortalEvent; send?: boolean }) {
  return (
    <form action={send ? submitEvent : saveEvent} className="adm-form">
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="row">
        <label>Title<input name="title" defaultValue={e?.title} required minLength={2} maxLength={120} /></label>
        <label>Hosted by<select name="kind" defaultValue={e?.kind ?? "own"}><option value="own">Us</option><option value="partner">A partner</option></select></label>
        <label>When<select name="status" defaultValue={e?.status ?? "upcoming"}><option value="upcoming">Coming up</option><option value="past">Already happened</option></select></label>
      </div>
      <div className="row">
        <label>Date, as people should read it<input name="dateLabel" defaultValue={e?.dateLabel} placeholder="10 Oct 2026" /></label>
        <label>Date, for sorting<input name="startsOn" type="date" defaultValue={e?.startsOn ?? ""} /></label>
        <label>Place<input name="location" defaultValue={e?.location} /></label>
        <label>Format<input name="format" defaultValue={e?.format} placeholder="Workshop, 3 hrs" /></label>
      </div>
      <label>What it is, in one line<input name="summary" defaultValue={e?.summary} maxLength={200} /></label>
      <label>Description<textarea name="description" defaultValue={e?.description} /></label>
      <label>Up to 3 facts, one per line: big | small<textarea name="facts" defaultValue={e?.facts.map((f) => f.join(" | ")).join("\n")} placeholder={"50+ | participants\n6 hrs | 12 – 6 PM"} /></label>
      <div className="row">
        <label>Link to register or read more<input name="link" type="url" defaultValue={e?.link ?? ""} placeholder="https://" /></label>
        <label>Link to the poster image<input name="posterUrl" type="url" defaultValue={e?.posterUrl ?? ""} placeholder="https://" /></label>
        {!send && <label>Order, lowest first<input name="sortOrder" type="number" defaultValue={e?.sortOrder ?? 0} /></label>}
        {!send && <label className="adm-check"><input type="checkbox" name="published" defaultChecked={e?.published ?? true} /> Show on the site</label>}
      </div>
      <div><Save busy={send ? "Sending…" : undefined}>{send ? "Send for approval" : e ? "Save changes" : "Create event"}</Save></div>
    </form>
  );
}
