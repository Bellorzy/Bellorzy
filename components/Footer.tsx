import Link from "next/link";
import { PAGES, site } from "@/lib/site";
import { SOCIAL } from "@/lib/social";
import { SocialIcon } from "./site/Icon";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot">
        <div className="foot-brand">
          <img src="/logo-white.svg" alt="Bellorzy" width="180" height="45" loading="lazy" />
          <p>By students, for students. Bellorzy was called Let’s Cook until December 2026.</p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <ul className="foot-pages">
          {PAGES.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}
          <li><Link href="/links">All links</Link></li>
          <li><Link href="/account">Your account</Link></li>
          <li><a href="/portal">Team portal</a></li>
        </ul>
        <ul className="foot-social">
          {SOCIAL.filter((s) => s.k !== "mail").map((s) => (
            <li key={s.k}><a href={s.u} target="_blank" rel="noreferrer" aria-label={s.n}><SocialIcon name={s.k} /></a></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
