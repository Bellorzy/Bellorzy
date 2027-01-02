import Link from "next/link";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Shot from "@/components/Shot";
import { getProjects } from "@/lib/data";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/projects", "Projects", "Official projects from Bellorzy Labs, and projects made by members of the community.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function ProjectsPage() {
  const all = await getProjects(), official = all.filter((p) => p.official), ours = all.filter((p) => !p.official);
  return (
    <Page quiet title="Projects" lead="What we look after, and what our members made.">
      <JsonLd data={{ "@graph": [crumbs(["Labs", "/labs"], ["Projects", "/projects"])] }} />
      <section aria-labelledby="official">
        <div className="wrap">
          <h2 id="official">Official projects</h2>
          <p className="lead s-cta">Made and looked after by Bellorzy Labs.</p>
          <ul className="n-tour s-gap">
            {official.map((p) => { const s = showcaseOf(p.slug); return <li key={p.id}>{s ? <Shot name={s.image.name} alt={s.image.alt} sizes="(max-width: 760px) 92vw, 640px" /> : <span />}<div><h3>{p.title}</h3><p>{p.tagline}</p>{s && <p className="h-status">{s.status}</p>}<p><Link className="x-link" href={`/projects/${p.slug}`}>See how {p.title} is built</Link></p>{s && <p><Go className="x-link" href={`/products/${p.slug}`}>Use {p.title}</Go></p>}</div></li>; })}
          </ul>
        </div>
      </section>
      <section className="mist" aria-labelledby="community">
        <div className="wrap split">
          <div><h2 id="community">Community projects</h2><p className="lead">Made by members, and theirs to keep. We check each one before it goes on the site.</p><Link href="/projects/new" className="x-btn s-cta">Submit a project</Link></div>
          {ours.length ? (
            <ul className="x-projects">{ours.map((p) => <li key={p.id}><Link href={`/projects/${p.slug}`}><h3>{p.title}</h3><p>{p.tagline}</p><small>By {p.authorName}{p.tags.length > 0 && `. ${p.tags.join(", ")}`}</small></Link></li>)}</ul>
          ) : (
            <dl className="ways">
              <div><dt>None yet</dt><dd>Yours could be the first. Small first projects are welcome.</dd></div>
              <div><dt>What you need</dt><dd>A name, a few lines about it, and a link to the code or to the live site.</dd></div>
              <div><dt>Made it with someone?</dt><dd>Say who did what. <Go className="x-inline" href="/labs/build-in-pairs">How building in pairs works</Go></dd></div>
            </dl>
          )}
        </div>
      </section>
    </Page>
  );
}
