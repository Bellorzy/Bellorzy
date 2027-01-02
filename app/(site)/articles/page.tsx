import Link from "next/link";
import Page from "@/components/Page";
import { Byline } from "@/components/site/Byline";
import { getArticles } from "@/lib/data";
import { seo } from "@/lib/seo";

export const metadata = seo("/articles", "Articles", "Guides, project stories and lessons from students and the Bellorzy team.");
const GUIDE = [["What to write about", "Something you built, an event you joined, or an idea you finally understood."], ["What makes it useful", "One clear point, the steps you took, and what went wrong."], ["It must be your own", "Say where facts and pictures come from. If AI helped, say so. Don’t copy."], ["How review works", "Someone from the team reads it. It goes live, or comes back with notes."], ["Your name on it", "You are shown as the author, and the article stays yours."]];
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
      <section className="mist">
        <div className="wrap split">
          <div><h2>Write for us</h2><p className="lead">You don’t need to be an expert. Write for the person you were a year ago.</p><Link href="/articles/new" className="x-btn s-cta">Write an article</Link></div>
          <dl className="ways">{GUIDE.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
    </Page>
  );
}
