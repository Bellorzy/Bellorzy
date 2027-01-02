import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { EXAM } from "@/lib/owl/knowledge/results";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/labs/ask-the-owl", "How we test Ask the Owl", "How Bellorzy’s owl understands questions, the test we give it, what it scored and where it still fails.");

const N = EXAM.now, CODE = "https://github.com/Bellorzy/Bellorzy/tree/main";
const pc = ([a, b]: readonly [number, number]) => `${((100 * a) / b).toFixed(1)}%, ${a} of ${b}`;
const day = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

const STEPS = [
  ["It tidies your words", "It fixes small typing mistakes, and reads the Hinglish people really type, such as “krte” for “karte”."],
  ["It compares them with what it learned", "About 4,600 example questions on 90 topics teach a small model which words belong to which topic. This happens on your device."],
  ["It picks the closest topic, or says it isn’t sure", "If two topics are close, it asks you which one. If nothing is close, it says so."],
  ["It shows a saved answer", "Every answer was written and saved beforehand. The owl never writes its own, so it can choose the wrong answer but it can’t invent one."],
];
const SCORES: [string, string][] = [
  ["All single questions", pc(N.single)], ["English", pc(N.english)], ["Hinglish", pc(N.hinglish)], ["Hindi", pc(N.hindi)], ["With typing mistakes", pc(N.typos)],
  ["Two questions in one, both answered", pc(N.several)], ["Follow-up questions", pc(N.followUps)], ["Not about Bellorzy, and turned down", pc(N.outside)],
];
const LIMITS = [
  ["We wrote both the lessons and the test", "Real students will ask in ways we did not think of. Expect a lower score than ours."],
  ["Some languages are tested lightly", `Only ${N.hindi[1]} test questions are in Hindi script. That is too few to be sure.`],
  ["It only knows Bellorzy", `Out of ${N.outside[1]} questions about other things, it wrongly answered 5.`],
  ["Chat spelling is harder", "On 75 new questions in quick chat spelling it got 88% right, not the 94% it gets on tidier Hinglish."],
  ["No real visitors are in the score", "We don’t record questions, so we can’t measure how it does with the people who use it."],
];

export default function OwlTestPage() {
  return (
    <Page quiet title="How we test Ask the Owl" lead={`On its first test it got ${EXAM.right}% of ${EXAM.questions} questions right. Here is what that means, and what it doesn’t.`} action={<Go className="x-btn" href="/about#ask-the-owl">Ask the Owl something</Go>}>
      <JsonLd data={{ "@graph": [crumbs(["Labs", "/labs"], ["How we test Ask the Owl", "/labs/ask-the-owl"])] }} />
      <section><div className="wrap split"><h2>What it is</h2><p className="lead s-full">A small question-answering program about Bellorzy. It understands English, Hindi and Hinglish. It is our own software, it runs inside your browser, and it sends nothing to an AI company.</p></div></section>
      <section className="mist"><div className="wrap split"><h2>How it understands a question</h2><ol className="x-steps">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>
      <section>
        <div className="wrap split">
          <h2>How the test works</h2>
          <dl className="ways">
            <div><dt>The questions were kept apart</dt><dd>We wrote the test and locked it before we wrote the lessons. It was not used to choose any setting.</dd></div>
            <div><dt>What counts as right</dt><dd>The owl has to give one answer, from exactly the right topic. If it asks “which one do you mean?”, that counts as wrong, even when the right choice is in the list.</dd></div>
            <div><dt>Why we quote the first score</dt><dd>The first run is the fairest, because nobody had seen the mistakes yet. Later versions score higher on the same test. That is partly because the owl got better, and partly because we know it better.</dd></div>
            <div><dt>What we found when we checked</dt><dd>22 of the {N.single[1]} questions now also appear in our practice questions or lessons, mostly short ones like “namaste”. Without them the score is {pc(N.fresh)}, so they did not change the result.</dd></div>
          </dl>
        </div>
      </section>
      <section className="mist">
        <div className="wrap split">
          <div><h2>The latest results</h2><p className="lead">Run on {day(N.date)}. One question was removed after the first run, because the person it was about left the team.</p></div>
          <dl className="n-specs">{SCORES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
      <section><div className="wrap"><h2>Where it falls short</h2><dl className="n-cols">{LIMITS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section className="mist">
        <div className="wrap split">
          <h2>Check it yourself</h2>
          <dl className="ways">
            <div><dt>Your questions stay with you</dt><dd>They are read on your device and forgotten when you close the page. We get one only if you press the button to send it. <Go className="x-inline" href="/privacy">Privacy</Go></dd></div>
            <div><dt>The test is public</dt><dd>The <Go className="x-inline" href={`${CODE}/scripts/owl/exam.ts`}>questions</Go>, the <Go className="x-inline" href={`${CODE}/lib/owl`}>code</Go> and our <Go className="x-inline" href={`${CODE}/docs/ask-the-owl/EVALUATION.md`}>notes</Go> are on GitHub. Run <code>npm run owl:exam</code> and you should get the same numbers.</dd></div>
          </dl>
        </div>
      </section>
    </Page>
  );
}
