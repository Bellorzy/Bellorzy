import type { Metadata } from "next";
import Page from "@/components/Page";
import { JoinForm } from "@/components/site/JoinForm";
import { getTeam } from "@/lib/data";

export const metadata: Metadata = { title: "Team", description: "The Foundry: the students who run Bellorzy." };
export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const team = await getTeam();
  return (
    <Page title="The Foundry" lead="The students who run Bellorzy: events, code, design, partnerships and everything in between.">
      <section className="light">
        <div className="wrap">
          <ul className="x-team">
            {team.map((m) => (
              <li key={m.name}>
                {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" style={{ objectPosition: m.photoPosition ?? "center 25%" }} /> : <span className="x-ini">{m.name[0]}</span>}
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
