import { FOOTER, LEGAL } from "@/lib/menu";
import { SOCIAL } from "@/lib/social";
import Go from "./Go";
import { SocialIcon } from "./site/Icon";

/** The servers run on UTC, so a new year would reach India five and a half hours late. */
const yearInIndia = () => new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());

/** The brand, then a directory of the whole site, then the small print. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="foot-band">
        <div>
          <Go href="/" aria-label="Bellorzy home"><img src="/logo-white.svg" alt="" width="168" height="42" loading="lazy" /></Go>
          <p>See the Unseen</p>
          <ul>
            {SOCIAL.filter((s) => s.k !== "mail").map((s) => (
              <li key={s.k}><a href={s.u} target="_blank" rel="noreferrer" aria-label={`Bellorzy on ${s.n}`}><SocialIcon name={s.k} /></a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="foot">
        <nav className="foot-cols" aria-label="Footer">
          {FOOTER.map((column) => (
            <div key={column[0].href}>
              {column.map(({ title, href, links }) => (
                <section key={href}>
                  <h2><Go href={href}>{title}</Go></h2>
                  {links.length > 0 && <ul>{links.map(([to, label]) => <li key={to}><Go href={to}>{label}</Go></li>)}</ul>}
                </section>
              ))}
            </div>
          ))}
        </nav>
        <div className="foot-end">
          <ul>{LEGAL.map(([href, label]) => <li key={href}><Go href={href}>{label}</Go></li>)}</ul>
          <div>
            <p>Bellorzy is a student-founded technology organisation, open to students from any college.</p>
            <p>© {yearInIndia()} Bellorzy. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
