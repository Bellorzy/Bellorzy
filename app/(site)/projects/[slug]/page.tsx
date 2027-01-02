import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import Featured from "@/components/Featured";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import { getProject, getProjects } from "@/lib/data";
import { abs, crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

type Props = { params: Promise<{ slug: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getProjects()).map((x) => ({ slug: x.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? seo(`/projects/${p.slug}`, p.official ? `${p.title}, from Bellorzy Labs` : p.title, p.tagline) : {};
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const show = showcaseOf(p.slug);
  const trail = crumbs(["Projects", "/projects"], [p.title, `/projects/${p.slug}`]);
  if (show) return (
    <Page title={p.title} lead={p.tagline}>
      <JsonLd data={{ "@graph": [trail, {
        "@type": "SoftwareApplication", name: p.title, description: show.about, url: show.live, applicationCategory: "EducationalApplication", operatingSystem: "Any, in a web browser",
        softwareVersion: show.releases[0].version, isAccessibleForFree: true, image: abs(`/assets/projects/${show.image.name}-800.webp`), author: show.contributors.map((name) => ({ "@type": "Person", name })),
      }] }} />
      <section aria-label="The app"><div className="wrap">
        <Featured repo={p.repoUrl} s={show} more={<a className="h-go" href={show.issues} target="_blank" rel="noreferrer">Good first issues for new contributors</a>} />
      </div></section>
      <section className="mist"><div className="wrap split"><h2>The problem</h2><p className="lead s-full">{show.problem}</p></div></section>
      <section><div className="wrap"><h2>What it does</h2><dl className="x-perks">{show.features.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section><div className="wrap is-close split"><div><h2>Get started</h2><a className="x-btn s-cta" href={show.live} target="_blank" rel="noreferrer">Open the app</a></div><ol className="x-steps">{show.start.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>
      <section className="mist"><div className="wrap split"><h2>Your data</h2><dl className="ways">{show.data.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap split">
          <h2>Versions</h2>
          <div>
            <dl className="ways">{show.releases.map((r) => <div key={r.version}><dt>{r.version}, {r.on}</dt><dd>{r.text}</dd></div>)}</dl>
            {p.repoUrl && <a className="x-link" href={`${p.repoUrl}/releases`} target="_blank" rel="noreferrer">All releases on GitHub</a>}
          </div>
        </div>
      </section>
      <section className="mist"><div className="wrap is-slim s-end"><h2>Help us build it</h2><Go className="x-btn" href="/labs#contribute">Make your first contribution</Go></div></section>
    </Page>
  );
  return (
    <Page>
      <JsonLd data={{ "@graph": [trail] }} />
      <article className="x-reader">
        <Link href="/projects" className="x-link">All projects</Link>
        <h1>{p.title}</h1>
        <p className="x-sub">{p.tagline}</p>
        <p className="x-muted">Community project by {p.authorName}{p.tags.length > 0 && `. ${p.tags.join(", ")}`}</p>
        <div className="x-btn-row">
          {p.repoUrl && <a className="x-btn" href={p.repoUrl} target="_blank" rel="noreferrer nofollow">View the code</a>}
          {p.url && <a className="x-btn x-ghost" href={p.url} target="_blank" rel="noreferrer nofollow">Open the live site</a>}
        </div>
        <div className="x-prose"><Markdown>{p.description}</Markdown></div>
      </article>
    </Page>
  );
}
