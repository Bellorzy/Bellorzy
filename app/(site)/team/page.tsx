import Image from "next/image";
import Page from "@/components/Page";
import Go from "@/components/Go";
import { SocialIcon } from "@/components/site/Icon";
import { getTeam } from "@/lib/data";
import { profilesOf } from "@/lib/people";
import { seo } from "@/lib/seo";


export const metadata = seo("/team", "The Foundry", "The students who lead Bellorzy, and what each of them looks after.");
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
      <section className="mist" id="join">
        <div className="wrap is-slim n-two">
          <div><h2>Work with us</h2><p>We are looking for people in technology, design, media and events.</p><Go className="x-link" href="/team/join">Join the team</Go></div>
          <div><h2>How we got here</h2><p>From a small group called Let’s Cook to Bellorzy.</p><Go className="x-link" href="/company/story">Read our story</Go></div>
        </div>
      </section>
    </Page>
  );
}
