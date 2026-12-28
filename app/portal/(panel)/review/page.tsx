import { Markdown } from "@/components/site/Markdown";
import { requireUser } from "@/lib/auth";
import { reviewQueue } from "@/lib/data";
import { reviewSubmission } from "../../actions";
import { Empty, Entry, Head, Tags } from "../ui";

export const metadata = { title: "Review" };

function Decide({ kind, id }: { kind: string; id: string }) {
  return (
    <form action={reviewSubmission} className="adm-decide">
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
      <label>Note to the author. Needed if you send it back.<input name="note" maxLength={600} placeholder="Add a screenshot and a link to the code" /></label>
      <div><button className="adm-btn" name="decision" value="approve">Approve and publish</button><button className="adm-btn is-ghost" name="decision" value="reject">Send back</button></div>
    </form>
  );
}

export default async function Review({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser();
  const { error } = await searchParams;
  const { articles, projects } = await reviewQueue();
  return (
    <>
      <Head title="Review">Articles and projects people sent in. Nothing goes live until someone here approves it.</Head>
      {error === "note" && <p className="adm-alert">Add a note so the author knows what to change.</p>}
      {articles.length + projects.length === 0 && <Empty title="Nothing to review">When someone sends in an article or a project, it waits here.</Empty>}
      {articles.length > 0 && (
        <section className="adm-section">
          <h2>Articles</h2>
          {articles.map((a) => (
            <Entry key={a.id} title={a.title} who={<p>By {a.authorName}, {a.readMinutes} min read</p>} at={a.createdAt} verb="Sent">
              {a.subtitle && <p className="adm-lead">{a.subtitle}</p>}
              <Tags of={a.tags} />
              <details className="adm-read"><summary>Read the article</summary><div className="adm-prose"><Markdown>{a.body}</Markdown></div></details>
              <Decide kind="article" id={a.id} />
            </Entry>
          ))}
        </section>
      )}
      {projects.length > 0 && (
        <section className="adm-section" id="projects">
          <h2>Projects</h2>
          {projects.map((p) => (
            <Entry key={p.id} title={p.title} who={<p>By {p.authorName}</p>} at={p.createdAt} verb="Sent">
              <p className="adm-lead">{p.tagline}</p>
              <Tags of={p.tags} />
              <p className="adm-links">{p.repoUrl && <a className="adm-link" href={p.repoUrl} target="_blank" rel="noreferrer nofollow">See the code</a>}{p.url && <a className="adm-link" href={p.url} target="_blank" rel="noreferrer nofollow">Open the project</a>}</p>
              <div className="adm-prose"><Markdown>{p.description}</Markdown></div>
              <Decide kind="project" id={p.id} />
            </Entry>
          ))}
        </section>
      )}
    </>
  );
}
