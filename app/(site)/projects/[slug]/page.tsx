import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import { getProject, getProjects } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getProjects()).map((x) => ({ slug: x.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? { title: p.title, description: p.tagline } : {};
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  return (
    <Page>
      <article className="x-reader">
        <Link href="/projects" className="x-link">All projects</Link>
        <h1>{p.title}</h1>
        <p className="x-sub">{p.tagline}</p>
        <p className="x-muted">By {p.authorName}{p.tags.length > 0 && `. ${p.tags.join(", ")}`}</p>
        <div className="x-btn-row">
          {p.repoUrl && <a className="x-btn" href={p.repoUrl} target="_blank" rel="noreferrer nofollow">View the code</a>}
          {p.url && <a className="x-btn x-ghost" href={p.url} target="_blank" rel="noreferrer nofollow">Open the live site</a>}
        </div>
        <div className="x-prose"><Markdown>{p.description}</Markdown></div>
      </article>
    </Page>
  );
}
