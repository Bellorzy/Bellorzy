import Image from "next/image";
import Page from "@/components/Page";
import { JoinForm } from "@/components/site/JoinForm";
import Go from "@/components/Go";
import { SocialIcon } from "@/components/site/Icon";
import { getTeam } from "@/lib/data";
import { profilesOf } from "@/lib/people";
import { seo } from "@/lib/seo";

const WORK = [["Tech", "Build and look after our software and this website."], ["Design", "Posters, covers, screens and anything people see."], ["PR & media", "Tell people what we do, in words, photos and video."], ["Events", "Plan workshops and help on the day."], ["Strategy", "Decide what is worth doing next, and who to do it with."], ["Chapter lead", "Start Bellorzy at your own college."]];
const STEPS = [["Send the form", "A few lines are enough. You don’t need a CV."], ["We read it", "A person from the team does, every time."], ["We write back", "With a next step if there is a place for you, and an honest no if there isn’t."]];

export const metadata = seo("/team", "The Foundry", "The students who lead Bellorzy, and how to join the team.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function TeamPage() {
  const team = await getTeam();
  return (
    <Page title="The Foundry" lead="The students who run Bellorzy: events, code, design, partnerships and everything in between.">
      <section className="light">
        <div className="wrap">
          <ul className="x-team">
            {team.map((m, i) => (
              <li key={m.name}>
                {m.photo ? <Image src={m.photo} alt={m.name} width={780} height={1040} sizes={i === 0 ? "(max-width: 900px) 92vw, 48vw" : "(max-width: 900px) 46vw, 23vw"} unoptimized={!m.photo.startsWith("/")} style={{ height: "auto", objectPosition: m.photoPosition ?? "center 25%" }} /> : <span className="x-ini">{m.name[0]}</span>}
                <h2>{m.name}</h2>
                <p>{m.role}</p>
                <div className="x-social">{profilesOf(m.name).map((s) => <a key={s.k} href={s.url} target="_blank" rel="noreferrer" aria-label={`${m.name} on ${s.label}`}><SocialIcon name={s.k} /></a>)}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section>
        <div className="wrap is-close">
          <h2>Where you could help</h2>
          <dl className="x-perks">{WORK.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
      <section className="mist" id="join">
        <div className="wrap split">
          <div>
            <h2>Help us run it</h2>
            <p className="lead">We want people who will own something: a workshop series, our social media, or a chapter at your college.</p>
            <ol className="x-steps s-gap">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
            <p className="s-gap x-muted">It is volunteer work, open to students from any college. This is for helping to run Bellorzy. To learn and meet people, <Go className="x-inline" href="/community">join the community</Go>. It has no form.</p>
          </div>
          <JoinForm />
        </div>
      </section>
    </Page>
  );
}
