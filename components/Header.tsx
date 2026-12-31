"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import Go from "./Go";
import { MENU } from "@/lib/site";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className={`bar ${open ? "is-open" : ""}`}>
      <Go href="/" className="logo" aria-label="Bellorzy home" onClick={close}>
        <img className="logo-day" src="/logo-midnight.svg" alt="" width="148" height="37" />
        <img className="logo-night" src="/logo-white.svg" alt="" width="148" height="37" />
      </Go>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="main-nav" aria-label="Main">
        {MENU.map(({ href, label, also }) => (
          <Go key={href} href={href} aria-current={[href, ...also].some((p) => path === p || path.startsWith(`${p}/`)) ? "page" : undefined} onClick={close}>{label}</Go>
        ))}
        <Go className="bar-account" href="/account" onClick={close}>Account</Go>
        <Go className="bar-cta" href="/partner" onClick={close}>Partner with us</Go>
      </nav>
    </header>
  );
}
