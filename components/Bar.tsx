"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Go from "./Go";
import type { MenuItem } from "@/lib/menu";

/**
 * The bar at the top. Each item is a link, with a small arrow that opens the pages under it.
 * A mouse can also just point at it. Keyboards and touch use the arrow, and Escape closes it.
 */
export default function Bar({ menu }: { menu: MenuItem[] }) {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const close = () => { setOpen(false); setSub(null); };

  useEffect(() => {
    if (!open && !sub) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Give the keyboard back to the button that opened it.
      (bar.current?.querySelector(sub ? `[aria-controls="menu-${sub.slice(1)}"]` : ".menu-button") as HTMLElement | null)?.focus();
      if (sub) setSub(null); else setOpen(false);
    };
    const away = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) close(); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [open, sub]);
  // The page behind a full-screen menu stays still.
  useEffect(() => { document.documentElement.style.overflow = open ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [open]);
  useEffect(() => { const wide = matchMedia("(min-width: 1121px)"), f = () => wide.matches && setOpen(false); wide.addEventListener("change", f); return () => wide.removeEventListener("change", f); }, []);

  return (
    <header ref={bar} className={`bar ${open ? "is-open" : ""}`} onBlur={(e) => { if (sub && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setSub(null); }}>
      <Go href="/" className="logo" aria-label="Bellorzy home" onClick={close}>
        <img src="/logo-midnight.svg" alt="" width="148" height="37" />
      </Go>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="main-nav" onClick={() => { setOpen(!open); setSub(null); }}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="main-nav" aria-label="Main">
        {menu.map(({ href, label, also, items }) => (
          <div key={href} className={`bar-item ${sub === href ? "is-open" : ""}`}
            onPointerEnter={(e) => { if (e.pointerType === "mouse" && !open) setSub(href); }} onPointerLeave={(e) => { if (e.pointerType === "mouse" && !open) setSub(null); }}>
            <Go href={href} aria-current={[href, ...also].some((p) => path === p || path.startsWith(`${p}/`)) ? "page" : undefined} onClick={close}>{label}</Go>
            <button type="button" aria-expanded={sub === href} aria-controls={`menu-${href.slice(1)}`} aria-label={`More in ${label}`} onClick={(e) => { if (open || e.detail === 0 || sub !== href) setSub(sub === href ? null : href); }}>
              <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.5-4.5" /></svg>
            </button>
            <ul id={`menu-${href.slice(1)}`}>{items.map(([to, name]) => <li key={to}><Go href={to} onClick={close}>{name}</Go></li>)}</ul>
          </div>
        ))}
        <Go className="bar-account" href="/account" onClick={close}>Account</Go>
        <Go className="bar-cta" href="/partner" onClick={close}>Partner with us</Go>
      </nav>
    </header>
  );
}
