import { FOOTER, LEGAL, site } from "@/lib/site";
import { SOCIAL } from "@/lib/social";
import Go from "./Go";
import { SocialIcon } from "./site/Icon";

/** The servers run on UTC, so a new year would reach India five and a half hours late. */
const yearInIndia = () => new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap foot">
        <div className="foot-brand">
          <img src="/logo-midnight.svg" alt="Bellorzy" width="180" height="45" loading="lazy" />
          <p>Bellorzy is a student-founded technology organisation bringing together learning, open-source development and innovation. Originally founded as Let’s Cook.</p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <nav className="foot-cols" aria-label="Footer">
          {FOOTER.map(([title, links]) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>{links.map(([href, label]) => <li key={href}><Go href={href}>{label}</Go></li>)}</ul>
            </div>
          ))}
        </nav>
        <div className="foot-end">
          <p>© {yearInIndia()} Bellorzy</p>
          <ul className="foot-legal">{LEGAL.map(([href, label]) => <li key={href}><Go href={href}>{label}</Go></li>)}</ul>
          <ul className="foot-social">
            {SOCIAL.filter((s) => s.k !== "mail").map((s) => (
              <li key={s.k}><a href={s.u} target="_blank" rel="noreferrer" aria-label={s.n}><SocialIcon name={s.k} /></a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
