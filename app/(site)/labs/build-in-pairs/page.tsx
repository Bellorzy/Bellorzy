import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/labs/build-in-pairs", "Build in pairs", "Two people finish one small, useful project together, and both can show what they did.");

const STEPS = [["Find your partner", "A friend, or someone from our community. Ask in the group if you have nobody yet."], ["Pick one small problem", "If you can’t explain it in one sentence, make it smaller."], ["Split it in writing", "Who does what, and by when. Change it when it stops being true."], ["Review each other", "Read your partner’s code before it goes in. This is where most of the learning is."], ["Finish, then show it", "Put it online and submit it. Each of you writes down what you did."]];
const IDEAS = [["For your hostel", "A page that says whose turn it is to do something."], ["For your class", "A list of deadlines that one person updates and everyone sees."], ["For your club", "A sign-up form that tells you when it is full."]];

export default function PairsPage() {
  return (
    <Page quiet title="Build in pairs" lead="Two people finish one small, useful thing. Both get the credit." action={<Go className="x-btn" href="/projects/new">Submit a project you built together</Go>}>
      <JsonLd data={{ "@graph": [crumbs(["Labs", "/labs"], ["Build in pairs", "/labs/build-in-pairs"])] }} />
      <section><div className="wrap"><p className="n-say">Alone, it is easy to stop halfway. In a big team, it is easy to hide. Two is enough to finish, and too few to disappear.</p></div></section>
      <section><div className="wrap is-close split"><h2>How it works</h2><ol className="x-steps">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>
      <section className="mist"><div className="wrap"><h2>Small ideas to start with</h2><dl className="n-cols">{IDEAS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section>
        <div className="wrap split">
          <h2>Before you start</h2>
          <dl className="ways">
            <div><dt>It is yours</dt><dd>You two own what you make. Bellorzy only shows it, if you want that.</dd></div>
            <div><dt>There is no deadline and no prize</dt><dd>Start when you like. The result is something you can talk about in an interview.</dd></div>
            <div><dt>We check before we publish</dt><dd>We look at each project before it goes on the site, and tell you what to fix.</dd></div>
          </dl>
        </div>
      </section>
      <section className="mist"><div className="wrap is-slim s-end"><h2>Need a partner?</h2><Go className="x-btn" href="/community/join">Join Bellorzy and ask</Go></div></section>
    </Page>
  );
}
