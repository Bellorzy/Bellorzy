import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { Byline } from "@/components/site/Byline";
import { CATEGORIES, inCategory } from "@/lib/categories";
import { getArticles } from "@/lib/data";
import { seo } from "@/lib/seo";

type Props = { params: Promise<{ category: string }> };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;
const of = async ({ params }: Props) => { const { category } = await params; return CATEGORIES.find((x) => x.slug === category); };
export async function generateMetadata(props: Props): Promise<Metadata> { const c = await of(props); return c ? seo(`/articles/category/${c.slug}`, `${c.name} articles`, c.lead) : {}; }

/** Articles of one kind. A category without an article has no page. */
export default async function CategoryPage(props: Props) {
  const c = await of(props), list = c ? inCategory(c.slug, await getArticles()) : [];
  if (!c || !list.length) notFound();
  return (
    <Page quiet title={c.name} lead={c.lead}>
      <section><div className="wrap">
        <ul className="x-articles">{list.map((a) => <li key={a.id}><Link href={`/articles/${a.slug}`}><div><h2>{a.title}</h2>{a.subtitle && <p>{a.subtitle}</p>}<Byline name={a.authorName} avatar={a.authorAvatar} team={a.byTeam} date={a.publishedAt} mins={a.readMinutes} /></div>{a.coverUrl && <img src={a.coverUrl} alt="" loading="lazy" />}</Link></li>)}</ul>
        <p className="s-gap"><Link className="x-link" href="/articles">See all articles</Link></p>
      </div></section>
    </Page>
  );
}
