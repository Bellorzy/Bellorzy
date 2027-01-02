import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Rows from "@/components/Rows";
import Shot from "@/components/Shot";
import { getProjects } from "@/lib/data";
import { EXAM } from "@/lib/owl/knowledge/results";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/labs", "Labs: open-source software", "Bellorzy Labs is where we experiment, build and release open-source software. See what we are building and how.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const HOW = [["Start with a real problem", "Something students deal with every week."], ["Make it small", "A first version that works beats a big plan."], ["Build in the open", "The code, the issues and the decisions are there for anyone to read."], ["Check before it ships", "Someone else reviews each change, and tests run before the live app is updated."]];

export default async function LabsPage() {
  const all = await getProjects(), ours = all.filter((p) => !p.official), lead = all.find((p) => p.official && showcaseOf(p.slug)), s = showcaseOf(lead?.slug);
  return (
    <Page title="Bellorzy Labs" lead="Where we experiment, build and release software in the open.">
      <JsonLd data={{ "@graph": [crumbs(["Labs", "/labs"])] }} />
      {lead && s && (
        <section aria-labelledby="featured">
          <div className="wrap n-side">
            <div>
              <p className="h-status">{s.status}, released {s.releases[0].on}</p>
              <h2 id="featured">{lead.title}</h2>
              <p className="lead">A study tracker with no framework, no server and no account. {s.tests} tests check it in four time zones.</p>
              <p><Go className="x-link" href={`/projects/${lead.slug}`}>See how {lead.title} is built</Go></p>
              <p><Go className="x-link" href={`/products/${lead.slug}`}>Use {lead.title}</Go></p>
            </div>
            <Shot name={s.image.name} alt={s.image.alt} sizes="(max-width: 1000px) 92vw, 720px" />
          </div>
        </section>
      )}
      <section className="mist" aria-labelledby="owl">
        <div className="wrap split is-even">
          <div>
            <h2 id="owl">An owl that runs in your browser</h2>
            <p className="lead">Ask the Owl answers questions about Bellorzy in English, Hindi and Hinglish. We wrote it ourselves. It sends nothing to an AI company, and your words stay on your device unless you choose to send them.</p>
            <p className="s-cta"><Go className="x-link" href="/about#ask-the-owl">Ask the Owl something</Go></p>
            <p><Go className="x-link" href="/labs/ask-the-owl">View evaluation methodology</Go></p>
          </div>
          <div className="n-talk" role="group" aria-label="An example">
            <p>kya kaam krte ho aap?</p>
            <p>Hum students ko seekhi hui cheezon se kuch banane mein madad karte hain.</p>
            <small>A real answer. On its first test, it got {EXAM.right}% of {EXAM.questions} questions right.</small>
          </div>
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>Explore Labs</h2>
          <Rows items={[
            { title: "Projects", text: ours.length ? "Official software, and projects by our members." : "Official software, and a place for projects by our members.", href: "/projects", go: "See all projects" },
            { title: "Open source", text: "Where the code is, what the licence allows and how to send your first change.", href: "/labs/open-source", go: "Start contributing" },
            { title: "Build in pairs", text: "Two people, one small useful thing, and credit for both.", href: "/labs/build-in-pairs", go: "See how it works" },
            { title: "Contributors", text: "The people whose work is in our software.", href: "/labs/contributors", go: "Meet the contributors" },
          ]} />
        </div>
      </section>
      <section className="mist"><div className="wrap split"><h2>How we build</h2><dl className="ways">{HOW.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap">
          <h2>Product, project or experiment?</h2>
          <dl className="n-cols">
            <div><dt>A product</dt><dd>Ready for anyone to use. <Go className="x-inline" href="/products">Our products</Go></dd></div>
            <div><dt>An official project</dt><dd>Software that Labs looks after. Its code and its plans are public.</dd></div>
            <div><dt>A community project</dt><dd>Made by a member, and theirs to keep. We only check it before it goes on the site.</dd></div>
          </dl>
        </div>
      </section>
    </Page>
  );
}
