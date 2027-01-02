import { FOOTER, LEGAL } from "@/lib/menu";
import { SOCIAL } from "@/lib/social";
import Go from "./Go";
import { SocialIcon } from "./site/Icon";

/** The servers run on UTC, so a new year would reach India five and a half hours late. */
const yearInIndia = () => new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());

/** A directory of the whole site, then the brand, then the small print. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="foot">
        <nav className="foot-cols" aria-label="Footer">
          {FOOTER.map(([title, links]) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>{links.map(([href, label]) => <li key={href}><Go href={href}>{label}</Go></li>)}</ul>
            </div>
          ))}
        </nav>
        <div className="foot-brand">
          <Go href="/" aria-label="Bellorzy home"><img src="/logo-midnight.svg" alt="" width="128" height="32" loading="lazy" /></Go>
          <p>See the Unseen</p>
          <ul className="foot-social">
            {SOCIAL.filter((s) => s.k !== "mail").map((s) => (
              <li key={s.k}><a href={s.u} target="_blank" rel="noreferrer" aria-label={`Bellorzy on ${s.n}`}><SocialIcon name={s.k} /></a></li>
            ))}
          </ul>
        </div>
        <div className="foot-end">
          <p>© {yearInIndia()} Bellorzy</p>
          <ul>{LEGAL.map(([href, label]) => <li key={href}><Go href={href}>{label}</Go></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
