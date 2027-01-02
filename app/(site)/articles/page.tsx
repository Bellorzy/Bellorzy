import Link from "next/link";
import Page from "@/components/Page";
import { Byline } from "@/components/site/Byline";
import { getArticles } from "@/lib/data";
import { openCategories } from "@/lib/categories";
import { seo } from "@/lib/seo";

export const metadata = seo("/articles", "Articles", "Guides, project stories and lessons from students and the Bellorzy team.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function ArticlesPage() {
  const articles = await getArticles(), groups = openCategories(articles);
  return (
    <Page title="Articles" lead="What we learned from building, competing and teaching. Written by the team, and by you." action={<Link href="/articles/new" className="x-btn">Write an article</Link>}>
      <section className="light">
        <div className="wrap">
          {groups.length > 0 && <ul className="n-tabs">{groups.map((c) => <li key={c.slug}><Link href={`/articles/category/${c.slug}`}>{c.name}</Link></li>)}</ul>}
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
      <section className="mist">
        <div className="wrap split">
          <div><h2>Write for us</h2><p className="lead">You don’t need to be an expert. Write for the person you were a year ago.</p><Link href="/articles/new" className="x-btn s-cta">Write an article</Link></div>
          <div>
            <p className="lead s-full">A bug that cost you a night. A hackathon you lost. An idea that only made sense the third time. If it helped you, it will help someone else.</p>
            <p className="s-cta"><Link className="x-link" href="/articles/guidelines">Read the editorial guidelines</Link></p>
          </div>
        </div>
      </section>
    </Page>
  );
}
