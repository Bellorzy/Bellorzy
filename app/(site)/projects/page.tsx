import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";
import { getProjects } from "@/lib/data";

export const metadata: Metadata = { title: "Projects", description: "Open-source work and projects built by the Bellorzy community." };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function ProjectsPage() {
  const all = await getProjects();
  return (
    <Page title="Projects" lead="Finished, half-finished or barely working. If you built it, people should be able to see it." action={<Link href="/projects/new" className="x-btn">Add your project</Link>}>
      <section className="light">
        <div className="wrap">
          <ul className="x-projects">
            {all.map((p) => (
              <li key={p.id}>
                <Link href={`/projects/${p.slug}`}>
                  <h2>{p.title}</h2>
                  <p>{p.tagline}</p>
                  <small>{p.official ? "Maintained by Bellorzy" : `By ${p.authorName}`}{p.tags.length > 0 && `. ${p.tags.join(", ")}`}</small>
                </Link>
              </li>
            ))}
          </ul>
          {all.every((p) => p.official) && <p className="lead">No community projects yet. Yours could be the first.</p>}
        </div>
      </section>
    </Page>
  );
}
