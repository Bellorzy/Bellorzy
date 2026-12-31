import { Markdown } from "@/components/site/Markdown";
import { requireAdmin } from "@/lib/auth";
import { reviewQueue } from "@/lib/data";
import { reviewSubmission } from "../../actions";
import { Empty, Entry, Head, Tags } from "../ui";

export const metadata = { title: "Review" };

function Decide({ kind, id }: { kind: string; id: string }) {
  return (
    <form action={reviewSubmission} className="adm-decide">
      <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
      <label>Note to the author. Needed if you send it back.<input name="note" maxLength={600} placeholder="Say what to change" /></label>
      <div><button className="adm-btn" name="decision" value="approve">Approve and publish</button><button className="adm-btn is-ghost" name="decision" value="reject">Send back</button></div>
    </form>
  );
}

export default async function Review({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const { articles, projects, events } = await reviewQueue();
  return (
    <>
      <Head title="Review">What members and visitors sent in. Nothing goes live until an admin approves it.</Head>
      {error === "note" && <p className="adm-alert">Add a note so the author knows what to change.</p>}
      {articles.length + projects.length + events.length === 0 && <Empty title="Nothing to review">When a member or a visitor sends something in, it waits here.</Empty>}
      {events.length > 0 && (
        <section className="adm-section" id="events">
          <h2>Events</h2>
          {events.map((e) => (
            <Entry key={e.id} title={e.title} who={<><p>By {e.by}</p><p>{e.dateLabel}</p>{e.location && <p>{e.location}</p>}{e.format && <p>{e.format}</p>}</>} at={e.createdAt} verb="Sent">
              {e.summary && <p className="adm-lead">{e.summary}</p>}
              {e.description && <p className="adm-said">{e.description}</p>}
              {e.facts.length > 0 && <Tags of={e.facts.map((f) => f.filter(Boolean).join(" "))} />}
              <p className="adm-mute">{e.kind === "own" ? "Hosted by us" : "Hosted by a partner"}, {e.status === "past" ? "already happened" : "coming up"}</p>
              {e.posterUrl && <p><a className="adm-link" href={e.posterUrl} target="_blank" rel="noreferrer nofollow">See the poster</a></p>}
              {e.link && <p><a className="adm-link" href={e.link} target="_blank" rel="noreferrer nofollow">{e.link}</a></p>}
              <Decide kind="event" id={e.id} />
            </Entry>
          ))}
        </section>
      )}
      {articles.length > 0 && (
        <section className="adm-section" id="articles">
          <h2>Posts and articles</h2>
          {articles.map((a) => (
            <Entry key={a.id} title={a.title} who={<><p>By {a.authorName}, {a.readMinutes} min read</p><p>{a.byTeam ? "From the team" : "From a visitor"}</p></>} at={a.createdAt} verb="Sent">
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
