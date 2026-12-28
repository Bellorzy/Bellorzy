"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ groups }: { groups: [string, [string, string, number?][]][] }) {
  const path = usePathname();
  return (
    <nav>
      {groups.map(([g, links]) => (
        <div key={g}>
          <p>{g}</p>
          {links.map(([href, label, n]) => {
            const on = href === "/portal" ? path === "/portal" : path.startsWith(href);
            return <Link key={href} href={href} className={on ? "on" : ""}>{label}{n ? <b>{n}</b> : null}</Link>;
          })}
        </div>
      ))}
    </nav>
  );
}
