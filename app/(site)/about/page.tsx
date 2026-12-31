import type { Metadata } from "next";
import Image from "next/image";
import { ArticleArt, PartnershipArt, WorkshopArt } from "@/components/Art";
import Beak from "@/components/Beak";
import EventPhoto from "@/components/EventPhoto";
import Go from "@/components/Go";
import Page from "@/components/Page";
import { Terminal } from "@/components/site/Terminal";
import { getEvents, getProjects, getStats, getTeam } from "@/lib/data";
import { photosOf } from "@/lib/photos";
import { site } from "@/lib/site";
import "./about.css";

export const metadata: Metadata = { title: "Company", description: "What Bellorzy is for, how it started, what we have done and who runs it." };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const MISSION = "We help students turn what they learn into things they have built";
/** Words in the owl’s colours. The last one is not orange, so the beak after it stands out. */
const LIT: Record<string, string> = { students: "is-ember", learn: "is-azure", built: "is-blue" };

/** When, what, more, and where to read about it. Keep to things that happened. */
const STORY: [string, string, string, string?, string?][] = [
  ["2026", "Let’s Cook begins", "A few students at GLA University start a tech community for people who would rather build than only attend."],
  ["10 October 2026", "Our first event", "Origin teaches how hackathons work, online, and ends with an ideathon.", "Read about Origin", "/events/origin"],
  ["7 November 2026", "Our first open-source project", "We start CodeOrbit, a free study tracker for people learning to code.", "See CodeOrbit", "/projects/codeorbit"],
  ["21 November 2026", "Out of the classroom", "We are community partner for Corporate Glitch’26, held at the Paytm office in Noida.", "Read about Corporate Glitch’26", "/events/corporate-glitch-26"],
  ["22 November 2026", "Portfolios, built live", "At Artifact, we make a portfolio site from an empty project and put it online.", "Read about Artifact", "/events/artifact"],
  ["December 2026", "Let’s Cook becomes Bellorzy", "We take a new name and an owl. The people and the idea stay the same."],
  ["Next", "Services, then products of our own", "Workshops and partnerships come first. After that, tools we make ourselves.", "See where we are going", "/#going"],
];

const BELIEFS = [
  ["Fundamentals first", "Learn how things work before you reach for the newest tool."],
  ["Finish something", "A small project that works teaches more than another course."],
  ["Stay after the results", "Teams still need help once the winners are announced."],
  ["Work in public", "Share the code, including the parts you are not proud of."],
];

export default async function AboutPage() {
  const [stats, events, team, projects] = await Promise.all([getStats(), getEvents(), getTeam(), getProjects()]);
  const past = events.filter((e) => e.status === "past");
  const taught = past.filter((e) => e.kind === "own").length;
  const partnered = past.filter((e) => e.kind === "partner").length;
  const open = projects.filter((p) => p.official).length;
  const [crowd] = photosOf("corporate-glitch-26");
  const count = (n: number, one: string, many: string) => <div><dt>{n === 1 ? one : many}</dt><dd>{n}</dd></div>;

  return (
    <Page>
      {/* 1. Purpose */}
      <section className="c-mission">
        <h1 aria-label={`${MISSION}.`}>
          {MISSION.split(" ").map((w, i, all) => (
            <span key={i} aria-hidden="true" className={LIT[w]} style={{ animationDelay: `${0.2 + i * 0.09}s` }}>{i === all.length - 1 ? <Beak after={w} /> : `${w} `}</span>
          ))}
        </h1>
        <p>Bellorzy is a tech community run entirely by students. It started at GLA University and is open to every college in India.</p>
        <div className="c-pics">
          <EventPhoto photo={crowd} sizes="(max-width: 760px) 92vw, 570px" />
          <img src="/assets/projects/codeorbit-800.webp" alt="CodeOrbit, our open-source study tracker" width={800} height={450} />
        </div>
      </section>

      {/* What we do */}
      <section>
        <div className="wrap c-tight">
          <h2>What we do</h2>
          <ul className="c-cards">
            {([
              ["Teach", "Beginner-first workshops where everyone builds something.", "/services/campus", <WorkshopArt key="a" />],
              ["Partner", "We help hackathons reach students, and bring teams to them.", "/services/partners", <PartnershipArt key="b" />],
              ["Build", "Our members make real software in the open.", "/labs", <img key="c" src="/assets/projects/codeorbit-800.webp" alt="" loading="lazy" />],
              ["Write", "Build logs, event stories and guides, by students.", "/articles", <ArticleArt key="d" />],
            ] as const).map(([t, d, href, pic]) => (
              <li key={t}><Go href={href}><div className="c-pic">{pic}</div><h3>{t}</h3><p>{d}</p></Go></li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Story */}
      <section className="mist" id="story">
        <div className="wrap c-story">
          <div>
            <h2>Our story</h2>
            <p className="lead">Bellorzy is new, and this is all of it so far.</p>
          </div>
          <ol>
            {STORY.map(([when, title, text, go, href]) => (
              <li key={title} className={when === "Next" ? "is-next" : ""}>
                <p>{when}</p>
                <h3>{title}</h3>
                <p>{text}</p>
                {go && href && <Go className="x-link" href={href}>{go}</Go>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Impact */}
      <section id="impact">
        <div className="wrap">
          <h2>What we have done so far</h2>
          <dl className="c-stats">
            <div><dt>members in our community</dt><dd>{stats.community}+</dd></div>
            {count(taught, "workshop taught", "workshops taught")}
            {count(partnered, "hackathon partnership", "hackathon partnerships")}
            {count(open, "open-source app, live today", "open-source projects")}
          </dl>
          <p className="c-note">Events are counted from our <Go href="/events#past">events page</Go>. Community size is our own count.</p>
        </div>
      </section>

      {/* 4. Principles */}
      <section>
        <div className="wrap c-tight">
          <h2>What we believe</h2>
          <dl className="c-beliefs">{BELIEFS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>

      {/* 6. Leadership. It comes before the owl, because people look for people first. */}
      <section>
        <div className="wrap c-tight">
          <div className="c-row"><h2>Who runs it</h2><Go className="x-link" href="/team">Meet the Foundry</Go></div>
          <ul className="c-team">
            {team.map((m) => (
              <li key={m.name}>
                {m.photo ? <Image src={m.photo} alt="" width={360} height={450} sizes="(max-width: 760px) 44vw, 180px" unoptimized={!m.photo.startsWith("/")} style={{ objectPosition: m.photoPosition ?? "center 25%" }} /> : <span className="x-ini">{m.name[0]}</span>}
                <h3>{m.name}</h3>
                <p>{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Ask the owl */}
      <section className="mist">
        <div className="wrap split">
          <div>
            <h2>Ask the owl</h2>
            <p className="lead">Short answers about us. Press a word below the box, or type it.</p>
          </div>
          <Terminal info={{ members: stats.community, events: events.map((e) => `${e.dateLabel}: ${e.title}, ${e.location}`), team: team.map((m) => `${m.name}, ${m.role}`) }} />
        </div>
      </section>

      {/* Get involved */}
      <section>
        <div className="wrap">
          <h2>Be part of it</h2>
          <ul className="c-links">
            <li><Go href="/team#join"><h3>Join the team</h3><p>Own something: a workshop series, our design or our social media.</p><span>Apply</span></Go></li>
            <li><Go href="/ambassador"><h3>Start a chapter</h3><p>Bring Bellorzy to your college as an ambassador.</p><span>See how it works</span></Go></li>
            <li><a href={`mailto:${site.email}`}><h3>Contact us</h3><p>Questions, press or partnerships. A person from the team replies.</p><span>{site.email}</span></a></li>
          </ul>
        </div>
      </section>
    </Page>
  );
}
