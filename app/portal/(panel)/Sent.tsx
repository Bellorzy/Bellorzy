import Link from "next/link";
import type { myTeamSubmissions } from "@/lib/data";
import { when } from "./when";

const STATE = { pending: "Waiting for an admin", live: "On the site", rejected: "Sent back", hidden: "Not on the site" } as const;

/** A member's posts and events, and where each one stands. */
export function Sent({ posts, events }: Awaited<ReturnType<typeof myTeamSubmissions>>) {
  const rows = [
    ...posts.map((p) => ({ key: p.id, kind: "Post", title: p.title, at: p.updatedAt, note: p.reviewNote, state: p.status === "published" ? "live" as const : p.status === "hidden" ? "hidden" as const : p.status === "rejected" ? "rejected" as const : "pending" as const, fix: `/portal/write?edit=${p.id}`, see: `/articles/${p.slug}` })),
    ...events.map((e) => ({ key: e.id, kind: "Event", title: e.title, at: e.createdAt, note: e.reviewNote, state: e.review === "approved" ? (e.published ? "live" as const : "hidden" as const) : e.review === "rejected" ? "rejected" as const : "pending" as const, fix: `/portal/events?edit=${encodeURIComponent(e.id)}`, see: `/events/${e.id}` })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  if (rows.length === 0) return <p className="adm-mute">Posts and events you send in show here, with what the admins decided.</p>;
  return (
    <ul className="adm-sent">
      {rows.map((r) => (
        <li key={r.key}>
          <b>{r.title}</b>
          <span className={`is-${r.state}`}>{STATE[r.state]}</span>
          <p>{r.kind}, {when(r.at)}. {r.state === "live" ? <Link className="adm-link" href={r.see} target="_blank">See it</Link> : r.state === "hidden" ? null : <Link className="adm-link" href={r.fix}>{r.state === "rejected" ? "Fix and send again" : "Change it"}</Link>}</p>
          {r.state === "rejected" && r.note && <p className="adm-note">{r.note}</p>}
        </li>
      ))}
    </ul>
  );
}
