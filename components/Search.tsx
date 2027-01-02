"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { QUICK } from "@/lib/menu";
import { find, type Entry } from "@/lib/find";
import Go from "./Go";

/** Search over public pages only. The list is fetched once, the first time someone opens the search. */
let kept: Promise<Entry[]> | null = null;
const load = () => (kept ??= fetch("/api/search").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { kept = null; throw e; }));

export default function Search({ done }: { done: () => void }) {
  const [q, setQ] = useState("");
  const [all, setAll] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null), list = useRef<HTMLUListElement>(null);
  useEffect(() => { input.current?.focus(); load().then(setAll, () => setFailed(true)); }, []);
  const hits = useMemo(() => (all && q.trim() ? find(all, q) : []), [all, q]);
  const asked = q.trim().length > 0;

  /** Up and down move through the results, and back up into the box. */
  const move = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = [...(list.current?.querySelectorAll("a") ?? [])], at = links.indexOf(document.activeElement as HTMLAnchorElement), to = at + (e.key === "ArrowDown" ? 1 : -1);
    if (!links.length) return;
    e.preventDefault();
    if (to < 0) input.current?.focus(); else links[Math.min(to, links.length - 1)].focus();
  };
  return (
    <div className="find" onKeyDown={move}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); list.current?.querySelector("a")?.click(); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        <input ref={input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Bellorzy" aria-label="Search Bellorzy" aria-controls="find-list" autoComplete="off" maxLength={80} enterKeyHint="search" />
      </form>
      <p className={asked && all && !hits.length ? "find-none" : "find-note"} role="status">
        {failed ? "Search isn’t working right now. These pages may help." : !asked ? "Quick links" : !all ? "Loading" : hits.length ? `${hits.length} result${hits.length === 1 ? "" : "s"}` : <>Nothing found for “{q.trim()}”. Try a shorter word, or one of these.</>}
      </p>
      <ul id="find-list" ref={list} className={hits.length ? "find-hits" : "find-quick"}>
        {hits.length ? hits.map((h) => <li key={h.h + h.t}><Go href={h.h} onClick={done}><b>{h.t}</b><small>{h.c}</small><span>{h.d}</span></Go></li>)
          : (!asked || all || failed) && QUICK.map(([href, label]) => <li key={href}><Go href={href} onClick={done}>{label}</Go></li>)}
      </ul>
    </div>
  );
}
