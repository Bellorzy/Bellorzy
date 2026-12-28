"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PAGES } from "@/lib/site";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className={`bar ${open ? "is-open" : ""}`}>
      <Link href="/" className="logo" aria-label="Bellorzy home" onClick={() => setOpen(false)}>
        <img className="logo-day" src="/logo-midnight.svg" alt="" width="148" height="37" />
        <img className="logo-night" src="/logo-white.svg" alt="" width="148" height="37" />
      </Link>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="main-nav" aria-label="Main">
        {PAGES.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
