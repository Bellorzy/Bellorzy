import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { Byline } from "@/components/site/Byline";
import { Markdown } from "@/components/site/Markdown";
import { getArticle } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? { title: a.title, description: a.subtitle || undefined, openGraph: { type: "article", images: [a.coverUrl || "/og-image.png"] } } : {};
}

export default async function ArticlePage({ params }: Props) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  return (
    <Page>
      <article className="x-reader">
        <Link href="/articles" className="x-link">All articles</Link>
        <h1>{a.title}</h1>
        {a.subtitle && <p className="x-sub">{a.subtitle}</p>}
        <Byline name={a.authorName} avatar={a.authorAvatar} team={a.byTeam} date={a.publishedAt} mins={a.readMinutes} />
        {a.coverUrl && <img className="x-cover" src={a.coverUrl} alt="" />}
        <div className="x-prose"><Markdown>{a.body}</Markdown></div>
        <p className="x-notice">Have something to share? <Link href="/articles/new">Write for Bellorzy</Link>. The team reads every article before it goes live.</p>
      </article>
    </Page>
  );
}
