import type { Metadata } from "next";
import Image from "next/image";
import { ArticleArt, BuildArt, PartnershipArt, SightArt, WorkshopArt } from "@/components/Art";
import Beak from "@/components/Beak";
import EventPhoto from "@/components/EventPhoto";
import Go from "@/components/Go";
import Journey from "@/components/Journey";
import Owl from "@/components/Owl";
import Page from "@/components/Page";
import { SocialIcon } from "@/components/site/Icon";
import { Terminal } from "@/components/site/Terminal";
import { getEvents, getProjects, getStats, getTeam } from "@/lib/data";
import { photosOf } from "@/lib/photos";
import { profilesOf } from "@/lib/people";
import { frameOf } from "@/lib/portraits";
import { site } from "@/lib/site";
import "./about.css";

export const metadata: Metadata = { title: "Company", description: "What Bellorzy does, how it started, why we chose the name and who leads it." };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const MISSION = "We help students turn what they learn into things they build";
/** Words in the owl’s colours. The last one is not orange, so the beak after it stands out. */
const LIT: Record<string, string> = { students: "is-ember", learn: "is-azure", build: "is-blue" };

/** When, what, more, and where to read about it. Keep to things that happened. */
const STORY: [string, string, string, string?, string?][] = [
  ["2026", "Where it all began", "Let’s Cook began with a simple idea: give students more opportunities to build, experiment and learn together."],
  ["10 October 2026", "Origin — Our first workshop", "Our first online workshop introduced students to hackathons and gave them an opportunity to put their ideas into practice through an ideathon.", "Read about Origin", "/events/origin"],
  ["7 November 2026", "Our first open-source project", "We launched CodeOrbit, a free, open-source study tracker designed for people learning to code.", "See CodeOrbit", "/projects/codeorbit"],
  ["21 November 2026", "Our first hackathon partnership", "We were community partner for Corporate Glitch’26, a hackathon held at the Paytm office in Noida, helping connect students with the opportunity.", "Read about Corporate Glitch’26", "/events/corporate-glitch-26"],
  ["22 November 2026", "Building portfolios with Artifact", "Students built and deployed their own portfolio websites from scratch during a live, hands-on workshop.", "Read about Artifact", "/events/artifact"],
  ["26 November 2026", "RavenX 2026", "We were community partner for this all-girls hackathon, organised by Hack4Tech.", "Read about RavenX 2026", "/events/ravenx-2026"],
  ["December 2026", "A new identity. A bigger vision.", "Let’s Cook became Bellorzy. Our community continued, with a broader ambition to build technology, develop products and create new opportunities."],
  ["Next", "The road ahead", "We are expanding our services, strengthening our open-source initiatives and exploring the development of our own technology products.", "See where we are going", "/#going"],
];

const WHY = [
  ["Why we evolved", "Through workshops, hackathons and open-source projects, we discovered opportunities beyond the events we organised. We wanted to build useful technology, explore new ideas and create products of our own. Bellorzy gives that ambition room to grow."],
  ["Why the owl", "The owl represents curiosity, intelligence and the ability to recognise possibilities that others might overlook. It reflects how we approach learning, problem-solving and discovery."],
  ["See the Unseen", "Our tagline is an invitation to look beyond the obvious. To discover a problem worth solving, a skill worth learning or an opportunity waiting to be explored."],
];

const BELIEFS = [
  ["Fundamentals first", "Understand how things work before reaching for the latest tools."],
  ["Build to completion", "Finishing a small, working project teaches lessons that theory alone cannot."],
  ["Beyond the results", "We continue supporting teams after hackathon results are announced, regardless of where they finish."],
  ["Build in the open", "We share our work, document what we learn and welcome others to contribute."],
];

export default async function AboutPage() {
  const [stats, events, team, projects] = await Promise.all([getStats(), getEvents(), getTeam(), getProjects()]);
  const past = events.filter((e) => e.status === "past");
  const taught = past.filter((e) => e.kind === "own").length;
  const partnered = past.filter((e) => e.kind === "partner").length;
  const open = projects.filter((p) => p.official).length;
  const [crowd] = photosOf("corporate-glitch-26");
  // To add a number later (colleges, contributors, students mentored), add a line. A number that is 0 is not shown.
  const metrics = ([
    [stats.community, "Community member", "Community members", "+"],
    [taught, "Workshop conducted", "Workshops conducted"],
    [partnered, "Hackathon partnership", "Hackathon partnerships"],
    [open, "Live open-source application", "Live open-source applications"],
  ] as [number, string, string, string?][]).filter(([n]) => n > 0);

  return (
    <Page>
      {/* 1. Purpose */}
      <section className="c-mission">
        <h1 aria-label={`${MISSION}.`}>
          {MISSION.split(" ").map((w, i, all) => (
            <span key={i} aria-hidden="true" className={LIT[w]} style={{ animationDelay: `${0.2 + i * 0.09}s` }}>{i === all.length - 1 ? <Beak after={w} /> : `${w} `}</span>
          ))}
        </h1>
        <p>Bellorzy is a student-founded technology organisation bringing together learning, open-source development and innovation. We create opportunities for people to learn, collaborate and build technology together.</p>
        <div className="c-pics">
          <EventPhoto photo={crowd} sizes="(max-width: 760px) 92vw, 570px" />
          <img src="/assets/projects/codeorbit-800.webp" srcSet="/assets/projects/codeorbit-800.webp 800w, /assets/projects/codeorbit-1600.webp 1600w" sizes="(max-width: 760px) 92vw, 570px" alt="The home screen of CodeOrbit, our open-source study tracker, with skills shown as planets in orbit" width={1600} height={900} />
        </div>
      </section>

      {/* What we do */}
      <section>
        <div className="wrap c-tight">
          <h2>What we do</h2>
          <ul className="c-cards">
            {([
              ["Teach", "Hands-on workshops that turn learning into practical skills.", "/services/campus", <WorkshopArt key="a" />],
              ["Partner", "We connect hackathons and organisations with students ready to participate and build.", "/services/partners", <PartnershipArt key="b" />],
              ["Build", "We develop open-source software and collaborate on real-world technology projects.", "/labs", <BuildArt key="c" />],
              ["Write", "We share technical guides, project experiences and stories from our community.", "/articles", <ArticleArt key="d" />],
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
            <p className="lead">Every milestone has shaped who we are today.</p>
          </div>
          <Journey>
            {STORY.map(([when, title, text, go, href]) => (
              <li key={title} className={when === "Next" ? "is-next" : ""}>
                <p>{when}</p>
                <h3>{title}</h3>
                <p>{text}</p>
                {go && href && <Go className="x-link" href={href}>{go}</Go>}
              </li>
            ))}
          </Journey>
        </div>
      </section>

      {/* Why Bellorzy. The owl's eyes follow the pointer, which is the only movement here. */}
      <section id="why-bellorzy">
        <div className="wrap c-why">
          <div className="c-sight"><SightArt /><Owl /></div>
          <div>
            <h2>Why Bellorzy?</h2>
            <p className="lead">We began with a simple belief that students should have the opportunity to build something of their own. That belief grew into Let’s Cook, and eventually, into Bellorzy.</p>
            {WHY.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
            <p className="c-ambition">Our ambition is to grow from a student-founded community in India into a global technology company, while continuing to create opportunities for the people who started with us and those who join us along the way.</p>
            <Go className="x-link" href="/#going">Explore our vision</Go>
          </div>
        </div>
      </section>

      {/* 3. Impact */}
      <section id="impact">
        <div className="wrap c-tight">
          <h2>Our impact</h2>
          <dl className="c-stats">
            {metrics.map(([n, one, many, more]) => <div key={many}><dt>{n === 1 ? one : many}</dt><dd>{n}{more}</dd></div>)}
          </dl>
          <p className="c-note">Events are counted from our <Go href="/events#past">events page</Go>. Community size is our own count.</p>
        </div>
      </section>

      {/* 4. Principles */}
      <section id="values">
        <div className="wrap c-tight">
          <h2>What we believe</h2>
          <dl className="c-beliefs">{BELIEFS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>

      {/* 6. Leadership. It comes before the owl, because people look for people first. */}
      <section id="foundry">
        <div className="wrap c-tight">
          <div className="c-row"><h2>The Foundry</h2><Go className="x-link" href="/team">Meet the team</Go></div>
          <p className="lead">The seven-member leadership team responsible for Bellorzy’s direction, strategy and operations.</p>
          <ul className="c-team">
            {team.map((m) => {
              const { zoom, at } = frameOf(m.photo ?? "");
              return (
                <li key={m.name}>
                  <div className="c-face">
                    {m.photo ? <Image src={m.photo} alt={`Portrait of ${m.name}`} width={780} height={975} sizes={`(max-width: 760px) ${Math.round(44 * zoom)}vw, ${Math.round(240 * zoom)}px`} unoptimized={!m.photo.startsWith("/")} style={{ objectPosition: m.photoPosition ?? "center 25%", transform: `scale(${zoom})`, transformOrigin: at }} /> : <span className="x-ini">{m.name[0]}</span>}
                  </div>
                  <h3>{m.name}</h3>
                  <p>{m.role}</p>
                  <div className="c-social">{profilesOf(m.name).map((s) => <a key={s.k} href={s.url} target="_blank" rel="noreferrer" aria-label={`${m.name} on ${s.label}`}><SocialIcon name={s.k} /></a>)}</div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 5. Ask the owl */}
      <section className="mist" id="ask-the-owl">
        <div className="wrap split c-ask">
          <div>
            <Owl />
            <h2>Ask the Owl</h2>
            <p className="lead">Curious about Bellorzy? Choose a topic or type a command to discover more.</p>
          </div>
          <Terminal facts={{
            members: stats.community,
            events: [...events].sort((a, b) => (a.startsOn ?? "9").localeCompare(b.startsOn ?? "9")).map((e) => ({ when: e.dateLabel, title: e.title, where: e.location, own: e.kind === "own", past: e.status === "past" })),
            team: team.map(({ name, role }) => ({ name, role })),
            values: BELIEFS.map(([t]) => t),
          }} />
        </div>
      </section>

      {/* Get involved */}
      <section id="join">
        <div className="wrap">
          <h2>Be part of it</h2>
          <ul className="c-links">
            <li><Go href="/team#join"><h3>Join the team</h3><p>Contribute your skills to technology, design, events, strategy or community development.</p><span>Apply</span></Go></li>
            <li><Go href="/ambassador"><h3>Start a chapter</h3><p>Represent Bellorzy at your college and create opportunities for students around you.</p><span>Become an ambassador</span></Go></li>
            <li><a href={`mailto:${site.email}`}><h3>Contact us</h3><p>Get in touch with our team for questions, partnerships and other enquiries.</p><span>{site.email}</span></a></li>
          </ul>
        </div>
      </section>
    </Page>
  );
}
