import type { Metadata } from "next";
import Page from "@/components/Page";
import { Terminal } from "@/components/site/Terminal";
import { getEvents, getStats, getTeam } from "@/lib/data";

export const metadata: Metadata = { title: "About", description: "What Bellorzy is, who runs it and what we believe." };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function AboutPage() {
  const [stats, events, team] = await Promise.all([getStats(), getEvents(), getTeam()]);
  return (
    <Page title="Who we are" lead="Bellorzy is run entirely by students. It started at GLA University in 2026 and is open to every college in India.">
      <section className="light">
        <div className="wrap split">
          <h2>In numbers</h2>
          <dl className="x-stats">
            <div><dt>members in the community</dt><dd>{stats.community}+</dd></div>
            <div><dt>students building with us</dt><dd>{stats.builders}+</dd></div>
            <div><dt>workshops</dt><dd>{stats.workshops}</dd></div>
            <div><dt>hackathon partnerships</dt><dd>{stats.partnerships}</dd></div>
          </dl>
        </div>
      </section>
      <section className="mist">
        <div className="wrap split">
          <h2>Ask the owl</h2>
          <Terminal info={{ members: stats.community, events: events.map((e) => `${e.dateLabel}: ${e.title}, ${e.location}`), team: team.map((m) => `${m.name}, ${m.role}`) }} />
        </div>
      </section>
      <section className="light">
        <div className="wrap split">
          <h2>What we believe</h2>
          <dl className="ways">
            <div><dt>Fundamentals first</dt><dd>Learn how things work before you reach for the newest tool.</dd></div>
            <div><dt>Finish something</dt><dd>A small project that works teaches more than another course.</dd></div>
            <div><dt>Stay after the results</dt><dd>Teams still need help once the winners are announced.</dd></div>
            <div><dt>Work in public</dt><dd>Share the code, including the parts you are not proud of.</dd></div>
          </dl>
        </div>
      </section>
    </Page>
  );
}
