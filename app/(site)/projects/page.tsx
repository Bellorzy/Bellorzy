import Link from "next/link";
import Go from "@/components/Go";
import Page from "@/components/Page";
import { getProjects } from "@/lib/data";
import { seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/projects", "Projects", "Software, experiments and open-source projects built by the Bellorzy community.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function ProjectsPage() {
  const all = await getProjects();
  return (
    <Page title="Projects" lead="Explore software, experiments and open-source projects built by the Bellorzy community. Small first projects are welcome." action={<Link href="/projects/new" className="x-btn">Add your project</Link>}>
      <section className="light">
        <div className="wrap">
          <ul className="x-projects">
            {all.map((p) => (
              <li key={p.id}>
                <Link href={`/projects/${p.slug}`}>
                  <h2>{p.title}</h2>
                  <p>{p.tagline}</p>
                  <small>{p.official ? "Official project, looked after by Bellorzy Labs" : `Community project by ${p.authorName}`}{p.tags.length > 0 && `. ${p.tags.join(", ")}`}{showcaseOf(p.slug) && `. ${showcaseOf(p.slug)!.status}`}</small>
                </Link>
              </li>
            ))}
          </ul>
          {all.every((p) => p.official) && <p className="lead">No community projects yet. Yours could be the first.</p>}
          <p className="s-gap x-muted">Official projects come from <Go className="x-inline" href="/labs">Bellorzy Labs</Go>. Community projects belong to the people who made them, and we check each one before it goes live.</p>
        </div>
      </section>
    </Page>
  );
}
