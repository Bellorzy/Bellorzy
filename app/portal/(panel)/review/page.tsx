import { requireUser } from "@/lib/auth";
import { reviewQueue } from "@/lib/data";
import { reviewSubmission } from "../../actions";
import { full, when } from "../when";

export const metadata = { title: "Review queue" };

function Decide({ kind, id }: { kind: string; id: string }) {
  return (
    <form action={reviewSubmission} className="adm-form" style={{ borderTop: "1px solid var(--line)", paddingTop: 12 }}>
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
      <label>Note to the author <span style={{ textTransform: "none", letterSpacing: 0 }}>(required to send back, shown on their account)</span><input name="note" placeholder="e.g. Add a screenshot and a link to the repo" /></label>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="adm-btn red adm-btn-sm" name="decision" value="approve">Approve &amp; publish</button>
        <button className="adm-btn ghost adm-btn-sm" name="decision" value="reject">Send back</button>
      </div>
    </form>
  );
}

export default async function Review({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireUser();
  const { error } = await searchParams;
  const { articles, projects } = await reviewQueue();
  return (
    <>
      <header className="adm-head"><div><h1>Review queue</h1><p className="adm-mute">Articles and projects submitted from the site. Nothing goes live until someone here approves it.</p></div></header>
      {error === "note" && <p className="adm-alert">Add a note so the author knows what to change.</p>}
      <h2 style={{ font: "700 20px var(--f-d)", margin: "8px 0 12px" }}>Articles · {articles.length}</h2>
      <div className="adm-list" style={{ marginBottom: 32 }}>
        {articles.length === 0 && <p className="adm-panel adm-mute">No articles waiting.</p>}
        {articles.map((a) => (
          <article className="adm-item" key={a.id}>
            <div className="adm-item-top"><div><h3>{a.title}</h3><span className="adm-mute">by {a.authorName} · {a.readMinutes} min · <time title={full(a.createdAt)}>{when(a.createdAt)}</time></span></div>{a.tags.length > 0 && <p className="adm-chips">{a.tags.map((t) => <span key={t}>{t}</span>)}</p>}</div>
            {a.subtitle && <p><i>{a.subtitle}</i></p>}
            <details><summary>Read the article</summary><div className="adm-msg" style={{ marginTop: 10 }}>{a.body}</div></details>
            <Decide kind="article" id={a.id} />
          </article>
        ))}
      </div>
      <h2 style={{ font: "700 20px var(--f-d)", margin: "8px 0 12px" }}>Projects · {projects.length}</h2>
      <div className="adm-list">
        {projects.length === 0 && <p className="adm-panel adm-mute">No projects waiting.</p>}
        {projects.map((p) => (
          <article className="adm-item" key={p.id}>
            <div className="adm-item-top"><div><h3>{p.title}</h3><span className="adm-mute">by {p.authorName} · {when(p.createdAt)}</span></div>{p.tags.length > 0 && <p className="adm-chips">{p.tags.map((t) => <span key={t}>{t}</span>)}</p>}</div>
            <p>{p.tagline}</p>
            <p className="adm-small">{p.repoUrl && <a className="adm-link" href={p.repoUrl} target="_blank" rel="noreferrer nofollow">{p.repoUrl}</a>} {p.url && <a className="adm-link" href={p.url} target="_blank" rel="noreferrer nofollow">{p.url}</a>}</p>
            <div className="adm-msg">{p.description}</div>
            <Decide kind="project" id={p.id} />
          </article>
        ))}
      </div>
    </>
  );
}
