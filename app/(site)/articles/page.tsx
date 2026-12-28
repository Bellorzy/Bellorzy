import type { Metadata } from "next";
import Link from "next/link";
import Page from "@/components/Page";
import { Byline } from "@/components/site/Byline";
import { getArticles } from "@/lib/data";

export const metadata: Metadata = { title: "Articles", description: "Writing from the Bellorzy team and community." };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function ArticlesPage() {
  const articles = await getArticles();
  return (
    <Page title="Articles" lead="What we learned from building, competing and teaching. Written by the team, and by you." action={<Link href="/articles/new" className="x-btn">Write an article</Link>}>
      <section className="light">
        <div className="wrap">
          {articles.length === 0 ? <p className="lead">No articles yet. Write the first one.</p> : (
            <ul className="x-articles">
              {articles.map((a) => (
                <li key={a.id}>
                  <Link href={`/articles/${a.slug}`}>
                    <div><h2>{a.title}</h2>{a.subtitle && <p>{a.subtitle}</p>}<Byline name={a.authorName} avatar={a.authorAvatar} team={a.byTeam} date={a.publishedAt} mins={a.readMinutes} /></div>
                    {a.coverUrl && <img src={a.coverUrl} alt="" loading="lazy" />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Page>
  );
}
