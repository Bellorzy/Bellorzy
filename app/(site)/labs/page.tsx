import Featured from "@/components/Featured";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { getProjects } from "@/lib/data";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";
import { SOCIAL } from "@/lib/social";

export const metadata = seo("/labs", "Labs: open-source software", "Bellorzy Labs is where we experiment, build and release open-source software. Try CodeOrbit, or make your first contribution.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const HOW = [["Start with a real problem", "Something students deal with every week."], ["Make it small", "A first version that works beats a big plan."], ["Build in the open", "The code, the issues and the decisions are on GitHub for anyone to read."], ["Check before it ships", "Someone else reviews each change, and tests run before the live app is updated."]];
const FIRST = [["Pick a good first issue", "Each one says what to change and when it is done."], ["Fork the project", "You get your own copy to work on. CodeOrbit needs nothing installed to run."], ["Make the change", "On a new branch. Ask in the issue if you get stuck."], ["Open a pull request", "We review it, you fix what is left, and your name is in the history for good."]];

export default async function LabsPage() {
  const all = await getProjects();
  const official = all.filter((p) => p.official), ours = all.filter((p) => !p.official);
  const lead = official.find((p) => showcaseOf(p.slug)), show = showcaseOf(lead?.slug), others = official.filter((p) => p !== lead);
  return (
    <Page title="Bellorzy Labs" lead="Where we experiment, build and release software that solves real problems." action={<Go className="x-btn" href="#contribute">Start contributing</Go>}>
      <JsonLd data={{ "@graph": [crumbs(["Labs", "/labs"])] }} />
      {lead && show && (
        <section aria-labelledby="live">
          <div className="wrap">
            <h2 id="live">Live now</h2>
            <Featured title={lead.title} repo={lead.repoUrl} s={show} more={<Go className="h-go" href={`/projects/${lead.slug}`}>More about {lead.title}</Go>} />
            {others.length > 0 && <ul className="x-projects s-gap">{others.map((p) => <li key={p.id}><Go href={`/projects/${p.slug}`}><h3>{p.title}</h3><p>{p.tagline}</p></Go></li>)}</ul>}
          </div>
        </section>
      )}
      <section className="mist"><div className="wrap split"><h2>How we build</h2><dl className="ways">{HOW.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section id="contribute">
        <div className="wrap split">
          <div>
            <h2>Your first contribution</h2>
            <p className="lead">You don’t need to be an expert. Small fixes count.</p>
            <div className="x-btn-row s-gap">
              {show && <a className="x-btn" href={show.issues} target="_blank" rel="noreferrer">See good first issues</a>}
              <a className="x-btn x-ghost" href={SOCIAL.find((s) => s.k === "github")!.u} target="_blank" rel="noreferrer">All our code</a>
            </div>
          </div>
          <ol className="x-steps">{FIRST.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>Two kinds of project</h2>
          <div className="s-two">
            <div><h3>Official projects</h3><p>Made, reviewed or looked after by Bellorzy. {lead ? `${lead.title} is the first.` : ""}</p>{lead && <Go className="x-link" href={`/projects/${lead.slug}`}>See {lead.title}</Go>}</div>
            <div><h3>Community projects</h3><p>Made by members, and theirs to keep. We check each one before it goes on the site. {ours.length === 0 && "There are none yet, so yours could be the first."}</p><Go className="x-link" href={ours.length ? "/projects" : "/projects/new"}>{ours.length ? "See community projects" : "Add your project"}</Go></div>
            <div><h3>Build in pairs</h3><p>Two people finish one small, useful thing. Each writes down what they did, so both can show it later.</p><Go className="x-link" href="/projects/new">Add a project you built together</Go></div>
          </div>
        </div>
      </section>
    </Page>
  );
}
