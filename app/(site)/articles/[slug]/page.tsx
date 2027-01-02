import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { Byline } from "@/components/site/Byline";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import { when } from "@/components/site/Byline";
import { Markdown, headings } from "@/components/site/Markdown";
import { Share } from "@/components/site/Share";
import { getArticle, getArticles } from "@/lib/data";
import { abs, crumbs, seo } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
export async function generateStaticParams() {
  return (await getArticles()).map((x) => ({ slug: x.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? seo(`/articles/${a.slug}`, a.title, a.subtitle || `An article by ${a.authorName}, on Bellorzy.`, { openGraph: { type: "article", images: [a.coverUrl || "/og-image.png"] } }) : {};
}

export default async function ArticlePage({ params }: Props) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  const parts = headings(a.body), long = a.readMinutes >= 4 && parts.length > 2;
  // Edited at least a day after it went live.
  const changed = a.publishedAt && a.updatedAt && +new Date(a.updatedAt) - +new Date(a.publishedAt) > 864e5 ? a.updatedAt : null;
  const more = (await getArticles()).filter((x) => x.id !== a.id).sort((x, y) => y.tags.filter((t) => a.tags.includes(t)).length - x.tags.filter((t) => a.tags.includes(t)).length).slice(0, 3);
  return (
    <Page>
      <JsonLd data={{ "@graph": [crumbs(["Articles", "/articles"], [a.title, `/articles/${a.slug}`]), { "@type": "Article", headline: a.title, description: a.subtitle || undefined, url: abs(`/articles/${a.slug}`), datePublished: a.publishedAt, dateModified: changed ?? a.publishedAt, author: { "@type": a.byTeam && /bellorzy/i.test(a.authorName) ? "Organization" : "Person", name: a.authorName }, publisher: { "@type": "Organization", name: "Bellorzy" }, image: abs(a.coverUrl || "/og-image.png") }] }} />
      <article className="x-reader">
        <Link href="/articles" className="x-link">All articles</Link>
        <h1>{a.title}</h1>
        {a.subtitle && <p className="x-sub">{a.subtitle}</p>}
        <Byline name={a.authorName} avatar={a.authorAvatar} team={a.byTeam} date={a.publishedAt} mins={a.readMinutes} />
        {changed && <p className="x-muted">Updated {when(changed)}</p>}
        {a.coverUrl && <img className="x-cover" src={a.coverUrl} alt="" />}
        {long && <nav className="x-toc" aria-label="In this article"><p>In this article</p><ol>{parts.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol></nav>}
        <div className="x-prose"><Markdown>{a.body}</Markdown></div>
        <Share title={a.title} />
        {more.length > 0 && <div className="x-more"><h2>Read next</h2><ul>{more.map((m) => <li key={m.id}><Go href={`/articles/${m.slug}`}>{m.title}</Go></li>)}</ul></div>}
        <p className="x-notice">Have something to share? <Link href="/articles/new">Write for Bellorzy</Link>. The team reads every article before it goes live.</p>
      </article>
    </Page>
  );
}
