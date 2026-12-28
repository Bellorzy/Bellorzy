"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFormStatus } from "react-dom";

type Action = (fd: FormData) => Promise<void>;

function Choices({ options, value, labels }: { options: readonly string[]; value: string; labels?: Record<string, string> }) {
  const { pending, data } = useFormStatus();
  const shown = pending ? String(data?.get("status") ?? value) : value; // show the choice at once, while it saves
  return options.map((s) => <button key={s} name="status" value={s} data-s={s} aria-pressed={shown === s} disabled={pending}>{labels?.[s] ?? s}</button>);
}

/** Moves something along: one button per step, the current one filled. */
export function Status({ action, id, ...rest }: { action: Action; id: string; options: readonly string[]; value: string; labels?: Record<string, string> }) {
  return <form action={action} className="adm-status" aria-label="Status"><input type="hidden" name="id" value={id} /><Choices {...rest} /></form>;
}

export function Save({ children, busy = "Saving…", className = "adm-btn", ...rest }: { children: React.ReactNode; busy?: string; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return <button {...rest} className={className} disabled={pending}>{pending ? busy : children}</button>;
}

/** Asks once more, in place, before doing something that can't be undone with a click. */
export function Confirm({ action, id, kind, ask, yes }: { action: Action; id: string; kind?: string; ask: string; yes: string }) {
  const [sure, setSure] = useState(false);
  if (!sure) return <button type="button" className="adm-link adm-danger" onClick={() => setSure(true)}>{ask}</button>;
  return (
    <form action={action} className="adm-confirm">
      <input type="hidden" name="id" value={id} />
      {kind && <input type="hidden" name="kind" value={kind} />}
      <Save busy="Working…" className="adm-btn adm-btn-sm is-danger">{yes}</Save>
      <button type="button" className="adm-link" onClick={() => setSure(false)}>Keep</button>
    </form>
  );
}

/** Jumps to someone's tasks. */
export function PersonPicker({ people, value, done }: { people: { id: string; name: string }[]; value: string; done: boolean }) {
  const router = useRouter();
  return (
    <select aria-label="Show one person's tasks" value={people.some((p) => p.id === value) ? value : ""} onChange={(e) => e.target.value && router.push(`/portal/tasks?who=${e.target.value}${done ? "&done=1" : ""}`)}>
      <option value="">Someone else…</option>
      {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
  );
}
