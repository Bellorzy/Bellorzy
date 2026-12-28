import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { publishedForPortal } from "@/lib/data";
import { saveProject } from "../../actions";
import { Save } from "../controls";
import { Manage } from "../Manage";
import { Empty, Head } from "../ui";
import { when } from "../when";

export const metadata = { title: "Posts and projects" };

const DONE: Record<string, string> = { saved: "Saved.", hidden: "It's off the site. You can show it again any time.", shown: "It's back on the site.", deleted: "Deleted." };

export default async function Published({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  const me = await requireAdmin();
  const { done, error } = await searchParams;
  const { posts, projects } = await publishedForPortal();
  return (
    <>
      <Head title="Posts and projects">Everything that has been published. Edit it, take it off the site, or delete it. We email the author when you do.</Head>
      {done && DONE[done] && <p className="adm-ok">{DONE[done]}</p>}
      {error && <p className="adm-alert">A project needs a name and one line about it.</p>}
      {posts.length + projects.length === 0 && <Empty title="Nothing published yet">Posts and projects show here once they go live.</Empty>}
      {posts.length > 0 && (
        <section className="adm-section">
          <h2>Posts</h2>
          {posts.map((p) => (
            <details className="adm-fold" key={p.id}>
              <summary><b>{p.title}</b><span>By {p.authorName}</span><span>{p.status === "hidden" ? "Hidden" : `Live, ${when(p.publishedAt)}`}</span></summary>
              <div className="adm-form">
                {p.subtitle && <p>{p.subtitle}</p>}
                <Manage kind="article" id={p.id} title={p.title} live={p.status !== "hidden"} see={`/articles/${p.slug}`} author={p.authorId || (p.teamAuthorId && p.teamAuthorId !== me.id) ? p.authorName : undefined}>
                  <Link className="adm-btn adm-btn-sm" href={`/portal/write?edit=${p.id}`}>Edit</Link>
                </Manage>
              </div>
            </details>
          ))}
        </section>
      )}
      {projects.length > 0 && (
        <section className="adm-section">
          <h2>Projects</h2>
          {projects.map((p) => (
            <details className="adm-fold" key={p.id}>
              <summary><b>{p.title}</b><span>By {p.authorName}</span><span>{p.status === "hidden" ? "Hidden" : `Live, ${when(p.publishedAt)}`}</span></summary>
              <div className="adm-form">
                <form action={saveProject} className="adm-form">
                  <input type="hidden" name="id" value={p.id} />
                  <div className="row">
                    <label>Name<input name="title" defaultValue={p.title} required minLength={2} maxLength={120} /></label>
                    <label>What it is, in one line<input name="tagline" defaultValue={p.tagline} required minLength={2} maxLength={200} /></label>
                    <label>Link to open it<input name="url" type="url" defaultValue={p.url ?? ""} placeholder="https://" /></label>
                    <label>Link to the code<input name="repoUrl" type="url" defaultValue={p.repoUrl ?? ""} placeholder="https://" /></label>
                    <label>Tags, with commas between<input name="tags" defaultValue={p.tags.join(", ")} /></label>
                  </div>
                  <label>Description. Markdown works.<textarea name="description" defaultValue={p.description} /></label>
                  <div><Save>Save changes</Save></div>
                </form>
                <Manage kind="project" id={p.id} title={p.title} live={p.status !== "hidden"} see={`/projects/${p.slug}`} author={p.authorId ? p.authorName : undefined} />
              </div>
            </details>
          ))}
        </section>
      )}
    </>
  );
}
