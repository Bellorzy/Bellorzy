import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/articles/guidelines", "Editorial guidelines", "What to write for Bellorzy Articles, what we check, and what happens after you submit.");

const GOOD = [["Something you built", "What it does, how you made it and what broke on the way."], ["Something you were part of", "A hackathon, a workshop or a first job. What you would do differently."], ["Something you finally understood", "Explain it the way you wish someone had explained it to you."]];
const RULES = [["It must be your own", "Write it yourself, and don’t copy. If you quote someone, say who."], ["Say where facts come from", "Link to the source. Leave out numbers you can’t back up."], ["If AI helped, say so", "One line is enough. You are still responsible for every word."], ["Use pictures you may use", "Your own, or free ones with credit. Ask people before you show their faces."], ["No adverts", "Write about tools because you used them, not because someone paid you."]];
const STEPS = [["You submit", "Sign in, write in plain text or Markdown, and send it."], ["An editor reads it", "Someone from the team, every time."], ["It goes live, or comes back", "With notes on what to change. Nothing is changed behind your back."], ["It stays yours", "You are shown as the author. Ask us to take it down whenever you want."]];

export default function GuidelinesPage() {
  return (
    <Page quiet title="Editorial guidelines" lead="You don’t need to be an expert. Write for the person you were a year ago." action={<Link className="x-btn" href="/articles/new">Write an article</Link>}>
      <JsonLd data={{ "@graph": [crumbs(["Articles", "/articles"], ["Editorial guidelines", "/articles/guidelines"])] }} />
      <section><div className="wrap"><h2>What to write about</h2><dl className="n-cols">{GOOD.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section className="mist"><div className="wrap split"><h2>What we check</h2><dl className="n-specs">{RULES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section><div className="wrap split"><h2>What happens after you submit</h2><ol className="x-steps">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>
    </Page>
  );
}
