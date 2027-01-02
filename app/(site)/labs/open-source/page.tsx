import Faq from "@/components/Faq";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/labs/open-source", "Open source", "Our code, its licence, and how to send your first change to a Bellorzy project.");

const FIRST = [["Pick a good first issue", "Each one says what is wrong, which files to change and when it is done."], ["Say you are on it", "Comment on the issue, so two people don’t do the same work."], ["Fork the project", "You get your own copy. CodeOrbit needs nothing installed to run."], ["Make the change", "On a new branch. Ask in the issue if you get stuck."], ["Open a pull request", "We review it, you fix what is left, and your name is in the history for good."]];
const FAQ: [string, string][] = [
  ["I have never used Git. Can I still help?", "Yes. Testing the app with only a keyboard, or taking screenshots, needs very little code. The guide explains each step."],
  ["Do I need to join Bellorzy first?", "No. Anyone can contribute."],
  ["How long does a review take?", "We are students, so we can’t promise a day. If you hear nothing for a week, comment on your pull request."],
  ["Can I use your code in my own project?", "Yes. The MIT licence allows it, even for paid work. Keep the licence text with it."],
  ["Is there an open-source project besides CodeOrbit?", "Not yet. This website’s code is public as well, if you want to read it."],
];

export default function OpenSourcePage() {
  const s = showcaseOf("codeorbit")!;
  return (
    <Page quiet title="Open source" lead="Our code is public. You can read it, use it and change it." action={<a className="x-btn" href={s.issues} target="_blank" rel="noreferrer">See good first issues</a>}>
      <JsonLd data={{ "@graph": [crumbs(["Labs", "/labs"], ["Open source", "/labs/open-source"])] }} />
      <section>
        <div className="wrap split">
          <div><h2>Your first contribution</h2><p className="lead">You don’t need to be an expert. Small fixes count.</p><p className="s-cta"><Go className="x-link" href={s.docs[0][0]}>Read the full guide on GitHub</Go></p></div>
          <ol className="x-steps">{FIRST.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>Where the code is</h2>
          <dl className="n-specs">
            <div><dt><Go className="x-inline" href="https://github.com/Bellorzy/CodeOrbit">CodeOrbit</Go></dt><dd>{s.about.split(". ")[0]}. {s.stack.join(", ")}. MIT licence.</dd></div>
            <div><dt><Go className="x-inline" href="https://github.com/Bellorzy/Bellorzy">This website</Go></dt><dd>Next.js and TypeScript, with Ask the Owl inside. Public to read.</dd></div>
          </dl>
        </div>
      </section>
      <section><div className="wrap split"><h2>Questions</h2><Faq items={FAQ} /></div></section>
      <section className="mist"><div className="wrap is-slim n-two"><div><h2>Would you rather not do it alone?</h2><p>Find a partner and finish something small together.</p><Go className="x-link" href="/labs/build-in-pairs">Build in pairs</Go></div><div><h2>Who has done it before</h2><p>See the people whose work is already in.</p><Go className="x-link" href="/labs/contributors">Meet the contributors</Go></div></div></section>
    </Page>
  );
}
