import type { Metadata } from "next";
import Image from "next/image";
import Page from "@/components/Page";
import { JoinForm } from "@/components/site/JoinForm";
import { getTeam } from "@/lib/data";

export const metadata: Metadata = { title: "Team", description: "The Foundry: the students who run Bellorzy." };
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
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="mist" id="join">
        <div className="wrap split">
          <div>
            <h2>Help us run it</h2>
            <p className="lead">We want people who will own something: a workshop series, our social media, or a chapter at your college.</p>
          </div>
          <JoinForm />
        </div>
      </section>
    </Page>
  );
}
