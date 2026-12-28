"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeButton } from "./(panel)/ThemeButton";

export type NavItem = [href: string, label: string, waiting?: number];

/** The menu: a column on computers, a bar with a Menu button on phones. */
export function Side({ groups, children }: { groups: NavItem[][]; children: React.ReactNode }) {
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path; // closes by itself when the page changes
  const waiting = groups.flat().reduce((n, [, , w]) => n + (w ?? 0), 0);
  return (
    <aside className={`adm-side${open ? " is-open" : ""}`}>
      <div className="adm-side-top">
        <Link href="/portal" aria-label="Portal overview"><img src="/logo-white.svg" alt="Bellorzy" width="132" height="33" /></Link>
        <ThemeButton />
        <button type="button" className="adm-menu" aria-expanded={open} aria-controls="portal-menu" onClick={() => setOpenAt(open ? null : path)}>
          {open ? "Close" : "Menu"}{!open && waiting > 0 && <b>{waiting}</b>}
        </button>
      </div>
      <div className="adm-side-body" id="portal-menu">
        <nav aria-label="Portal">
          {groups.map((links) => (
            <ul key={links[0][0]}>
              {links.map(([href, label, n]) => {
                const on = href === "/portal" ? path === href : path.startsWith(href);
                return <li key={href}><Link href={href} aria-current={on ? "page" : undefined}>{label}{n ? <b aria-label={`${n} waiting`}>{n}</b> : null}</Link></li>;
              })}
            </ul>
          ))}
        </nav>
        {children}
      </div>
    </aside>
  );
}
