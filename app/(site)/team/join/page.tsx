import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { JoinForm } from "@/components/site/JoinForm";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/team/join", "Join the team", "Help run Bellorzy: technology, design, media, events or strategy. What each role does, and how to apply.");

const WORK = [["Tech", "Build and look after our software and this website."], ["Design", "Posters, covers, screens and anything people see."], ["PR & media", "Tell people what we do, in words, photos and video."], ["Events", "Plan workshops and help on the day."], ["Strategy", "Decide what is worth doing next, and who to do it with."], ["Chapter lead", "Start Bellorzy at your own college."]];
const STEPS = [["Send the form", "A few lines are enough. You don’t need a CV."], ["We read it", "A person from the team does, every time."], ["We write back", "With a next step if there is a place for you, and an honest no if there isn’t."]];

export default function JoinTeamPage() {
  return (
    <Page quiet title="Join the team" lead="We want people who will own something: a workshop series, our social media, or a chapter at your college." action={<a className="x-btn" href="#apply">Apply now</a>}>
      <JsonLd data={{ "@graph": [crumbs(["The Foundry", "/team"], ["Join the team", "/team/join"])] }} />
      <section><div className="wrap"><h2>Where you could help</h2><dl className="x-perks">{WORK.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section className="mist"><div className="wrap split"><h2>What you should know</h2><dl className="ways"><div><dt>It is volunteer work</dt><dd>There is no salary. We say so now, so nobody finds out later.</dd></div><div><dt>Any college, any year</dt><dd>We work online, and meet at events when we can.</dd></div><div><dt>It is not the same as the community</dt><dd>To learn and meet people, <Go className="x-inline" href="/community/join">join the community</Go>. It has no form.</dd></div></dl></div></section>
      <section id="apply"><div className="wrap split"><div><h2>Apply</h2><ol className="x-steps s-gap">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></div><JoinForm /></div></section>
    </Page>
  );
}
