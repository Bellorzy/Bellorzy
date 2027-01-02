"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { activeIn, sectionOf } from "@/lib/menu";
import Go from "./Go";

/** The second bar, for the pages of one part of the site. It stays in reach while the page scrolls. On small screens the links open under the name. */
export default function SectionBar() {
  const path = usePathname(), s = sectionOf(path);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); bar.current?.querySelector("button")?.focus(); } };
    const away = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [open]);
  if (!s) return null;
  const now = activeIn(s, path), close = () => setOpen(false);
  return (
    <nav ref={bar} className={`sub${open ? " is-open" : ""}`} aria-label={s.name}>
      <div className="sub-in">
        <Go href={s.href} className="sub-name" onClick={close}>{s.name}</Go>
        <button type="button" className="sub-more" aria-expanded={open} aria-controls="sub-links" onClick={() => setOpen(!open)}><span className={s.action && "is-wide"}>{s.links.find(([h]) => h === now)?.[1] ?? "Browse"}</span><i aria-hidden="true" /></button>
        <ul id="sub-links">{s.links.map(([href, label]) => <li key={href}><Go href={href} aria-current={href === now ? "page" : undefined} onClick={close}>{label}</Go></li>)}</ul>
        {s.action && <Go href={s.action[0]} className="sub-do">{s.action[1]}</Go>}
      </div>
    </nav>
  );
}
