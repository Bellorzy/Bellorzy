import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import { getProject, getProjects } from "@/lib/data";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

type Props = { params: Promise<{ slug: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getProjects()).map((x) => ({ slug: x.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? seo(`/projects/${p.slug}`, showcaseOf(p.slug) ? `Inside ${p.title}` : p.title, showcaseOf(p.slug) ? `How ${p.title} is built: the code, the checks, the versions and where to help.` : p.tagline) : {};
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const show = showcaseOf(p.slug);
  const trail = crumbs(["Projects", "/projects"], [p.title, `/projects/${p.slug}`]);
  // Our own software: this page is for people who want to read or change the code. People who want to use it go to the product page.
  if (show) return (
    <Page quiet title={`Inside ${p.title}`} lead={`How ${p.title} is built, how we keep it working, and where you can help.`} action={<div className="x-btn-row s-cta">{p.repoUrl && <a className="x-btn" href={p.repoUrl} target="_blank" rel="noreferrer">View the code on GitHub</a>}<Go className="x-link" href={`/products/${p.slug}`}>Looking for the app?</Go></div>}>
      <JsonLd data={{ "@graph": [trail, { "@type": "SoftwareSourceCode", name: p.title, description: show.about, codeRepository: p.repoUrl, programmingLanguage: show.stack[0], license: "https://opensource.org/license/mit", author: show.contributors.map((name) => ({ "@type": "Person", name })) }] }} />
      <section><div className="wrap is-slim"><dl className="x-facts"><div><dt>Status</dt><dd>{show.status}</dd></div><div><dt>Licence</dt><dd>{show.licence}</dd></div><div><dt>Built with</dt><dd>{show.stack.join(", ")}</dd></div><div><dt>Made by</dt><dd>{show.contributors.join(", ")}</dd></div></dl></div></section>
      <section className="mist"><div className="wrap split"><h2>The problem</h2><p className="lead s-full">{show.problem}</p></div></section>
      <section>
        <div className="wrap split is-even">
          <div><h2>No framework, on purpose</h2><p className="lead">You can read every line without learning React first. Start with app.js.</p></div>
          <pre className="n-code" tabIndex={0} aria-label="Folders and files in the project"><code>{show.files}</code></pre>
        </div>
      </section>
      <section><div className="wrap is-close"><h2>What each part does</h2><dl className="n-specs">{show.parts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section className="mist"><div className="wrap"><h2>How we keep it working</h2><dl className="n-cols">{show.checks.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap split">
          <div><h2>What comes next</h2><p className="lead">In this order, unless someone brings a better idea.</p></div>
          <div><ul className="s-ticks n-flat">{show.next.map((x) => <li key={x}>{x}</li>)}</ul><div className="x-btn-row s-gap"><a className="x-btn" href={show.issues} target="_blank" rel="noreferrer">Pick a good first issue</a><Go className="x-link" href="/labs/open-source">How to contribute</Go></div></div>
        </div>
      </section>
      <section><div className="wrap is-close"><h2>What it can’t do yet</h2><dl className="n-cols">{show.limits.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section className="mist"><div className="wrap split"><h2>Read more</h2><dl className="n-specs">{show.docs.map(([h, t, d]) => <div key={h}><dt><Go className="x-inline" href={h}>{t}</Go></dt><dd>{d}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap split">
          <h2>Versions</h2>
          <div>
            <dl className="ways">{show.releases.map((r) => <div key={r.version}><dt>{r.version}, {r.on}</dt><dd>{r.text}</dd></div>)}</dl>
            {p.repoUrl && <a className="x-link" href={`${p.repoUrl}/releases`} target="_blank" rel="noreferrer">All releases on GitHub</a>}
          </div>
        </div>
      </section>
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
