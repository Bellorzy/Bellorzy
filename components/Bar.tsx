"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MENU, topOf } from "@/lib/menu";
import Go from "./Go";
import Search from "./Search";

/**
 * The bar at the top, with one wide panel under it. Every word in the bar is a link to a real page.
 * A mouse that rests on a word opens its panel. Keyboards use a small button that only shows when it has the focus.
 * On small screens the same list becomes a full page menu.
 */
export default function Bar() {
  const path = usePathname(), here = topOf(path);
  const bar = useRef<HTMLElement>(null), timer = useRef(0);
  /** What is open: an item's address, "search" or nothing. */
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const last = useRef(open);
  last.current = open;

  const later = (what: string | null, ms: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(what), ms); };
  const close = () => { clearTimeout(timer.current); setOpen(null); setMenu(false); };
  const opener = (what: string) => bar.current?.querySelector<HTMLElement>(what === "search" ? ".bar-search" : `[aria-controls="panel-${what.slice(1)}"]`);

  useEffect(() => {
    if (!open && !menu) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Give the keyboard back to the button that opened it, but only if it was inside.
      const from = last.current, inside = bar.current?.contains(document.activeElement);
      if (from) { setOpen(null); if (inside) opener(from)?.focus(); } else { setMenu(false); bar.current?.querySelector<HTMLElement>(".bar-menu")?.focus(); }
    };
    const away = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) close(); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", away);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, [open, menu]);
  // The page behind a full-screen menu stays still.
  useEffect(() => { document.documentElement.style.overflow = menu ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [menu]);
  useEffect(() => { const wide = matchMedia("(min-width: 1001px)"), f = () => close(); wide.addEventListener("change", f); return () => { wide.removeEventListener("change", f); clearTimeout(timer.current); }; }, []);
  // The white sheet grows to the height of whatever is open, so moving between items feels like one panel.
  useLayoutEffect(() => {
    const el = bar.current!, panel = open && el.querySelector<HTMLElement>(`#panel-${open.replace("/", "")}`);
    if (!panel) { el.style.setProperty("--sheet", "0px"); return; }
    const fit = () => el.style.setProperty("--sheet", `${panel.offsetHeight}px`);
    fit();
    const size = new ResizeObserver(fit); size.observe(panel);
    return () => size.disconnect();
  }, [open]);

  return (
    <>
      <header ref={bar} className={`bar${menu ? " is-menu" : ""}${open ? " is-open" : ""}`}
        onPointerLeave={(e) => { if (e.pointerType === "mouse" && !menu && open !== "search") later(null, 260); }}
        onBlur={(e) => { if (open && !menu && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) close(); }}>
        <div className="bar-sheet" aria-hidden="true" />
        <Go href="/" className="logo" aria-label="Bellorzy home" onClick={close}><img src="/logo-midnight.svg" alt="" width="148" height="37" /></Go>
        <nav id="main-nav" aria-label="Main">
          <ul className="bar-list">
            {MENU.map(({ href, label, big, small }) => (
              <li key={href} className={`bar-item${open === href ? " is-open" : ""}`}
                onPointerEnter={(e) => { if (e.pointerType === "mouse" && !menu && open !== "search") later(href, open ? 90 : 160); }}>
                <Go href={href} className="bar-link" aria-current={here === href ? (path === href ? "page" : "true") : undefined} onClick={close}>{label}</Go>
                <button type="button" className="bar-plus" aria-expanded={open === href} aria-controls={`panel-${href.slice(1)}`} aria-label={`${label} menu`} onClick={() => { clearTimeout(timer.current); setOpen(open === href ? null : href); }} />
                <div className="panel" id={`panel-${href.slice(1)}`}>
                  <div className="panel-in">
                    <ul className="panel-big">{big.map(([to, name]) => <li key={to}><Go href={to} onClick={close}>{name}</Go></li>)}</ul>
                    {small.map(([title, links]) => (
                      <div key={title}><p>{title}</p><ul>{links.map(([to, name]) => <li key={to}><Go href={to} onClick={close}>{name}</Go></li>)}</ul></div>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="bar-icon bar-search" aria-expanded={open === "search"} aria-controls="panel-search" aria-label="Search Bellorzy" onClick={() => { clearTimeout(timer.current); setMenu(false); setOpen(open === "search" ? null : "search"); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        </button>
        <Go href="/account" className="bar-icon" aria-label="Your account" aria-current={path === "/account" ? "page" : undefined} onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6" /></svg>
        </Go>
        <button type="button" className="bar-icon bar-menu" aria-expanded={menu} aria-controls="main-nav" aria-label="Menu" onClick={() => { const on = !menu; close(); setMenu(on); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h16" /><path d="M4 15.5h16" /></svg>
        </button>
        <div className="panel is-search" id="panel-search"><div className="panel-in">{open === "search" && <Search done={close} />}</div></div>
      </header>
      <div className={`bar-shade${open && !menu ? " is-on" : ""}`} aria-hidden="true" />
    </>
  );
}
