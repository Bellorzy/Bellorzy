import Image from "next/image";
import { ArticleArt, BuildArt, PartnershipArt, WorkshopArt } from "@/components/Art";
import AskOwl from "@/components/AskOwl";
import Beak from "@/components/Beak";
import EventPhoto from "@/components/EventPhoto";
import Go from "@/components/Go";
import Journey from "@/components/Journey";
import Page from "@/components/Page";
import Sight from "@/components/Sight";
import { SocialIcon } from "@/components/site/Icon";
import { getArticles, getEvents, getProjects, getStats, getTaught, getTeam } from "@/lib/data";
import { photosOf } from "@/lib/photos";
import { profilesOf } from "@/lib/people";
import { frameOf } from "@/lib/portraits";
import { crumbs, seo } from "@/lib/seo";
import { site } from "@/lib/site";
import { eventPic, timeline } from "@/lib/timeline";
import JsonLd from "@/components/JsonLd";
import FounderLetter from "@/components/FounderLetter";
import "./about.css";
import "./ask.css";

export const metadata = seo("/about", "About Bellorzy", "What Bellorzy does, how it started as Let’s Cook, why it chose the name and the owl, and who leads it.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const MISSION = "We help students turn what they learn into things they build";
/** Words in the owl’s colours. The last one is not orange, so the beak after it stands out. */
const LIT: Record<string, string> = { students: "is-ember", learn: "is-azure", build: "is-blue" };

/** One line each. The owl on this page has the longer answers. */
const WHY = [
  ["Why we evolved", "Let’s Cook helped students learn and build together. We needed a name that could grow with that."],
  ["Why the owl", "An owl notices what others overlook. So do people who build useful things."],
  ["See the Unseen", "Every useful idea starts with someone who saw what others missed."],
];

const BELIEFS = [
  ["Fundamentals first", "Know how it works before the newest tool."],
  ["Build to completion", "One finished project beats ten started ones."],
  ["Beyond the results", "We keep helping teams, wherever they finish."],
  ["Build in the open", "We share our work, and welcome yours."],
];


export default async function AboutPage() {
  const [stats, events, team, projects, lessons, articles] = await Promise.all([getStats(), getEvents(), getTeam(), getProjects(), getTaught(), getArticles()]);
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
      <JsonLd data={{ "@graph": [crumbs(["Company", "/about"])] }} />
      {/* 1. Purpose */}
      <section className="c-hero">
        <EventPhoto photo={crowd} sizes="100vw" first />
        <div className="c-mission">
          <h1 aria-label={`${MISSION}.`}>
            {MISSION.split(" ").map((w, i, all) => (
              <span key={i} aria-hidden="true" className={LIT[w]} style={{ animationDelay: `${0.2 + i * 0.09}s` }}>{i === all.length - 1 ? <Beak after={w} /> : `${w} `}</span>
            ))}
          </h1>
          <p>{site.about}</p>
        </div>
      </section>

      {/* What we do */}
      <section>
        <div className="wrap c-tight">
          <h2>What we do</h2>
          <ul className="c-cards">
            {([
              ["Teach", "Hands-on workshops.", "/services/campus", <WorkshopArt key="a" />],
              ["Partner", "Teams for your hackathon.", "/services/partners", <PartnershipArt key="b" />],
              ["Build", "Open-source software.", "/labs", <BuildArt key="c" />],
              ["Write", "Guides and stories by students.", "/articles", <ArticleArt key="d" />],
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
            <p className="lead">A short one, so far.</p>
          </div>
          <Journey>
            {timeline(events).map((s) => (
              <li key={s.title} className={s.when === "Next" ? "is-next" : ""}>
                <div>
                  <p>{s.when}</p>
                  <h3>{s.href ? <Go href={s.href}>{s.title}</Go> : s.title}</h3>
                  <p>{s.text}</p>
                </div>
                {s.pic && <div className={s.tile ? "c-shot is-tile" : "c-shot"}><img src={s.pic} alt={s.alt ?? ""} width={800} height={450} loading="lazy" decoding="async" /></div>}
              </li>
            ))}
          </Journey>
        </div>
      </section>

      {/* Why Bellorzy. The owl looks around, and what it looks at comes into colour. */}
      <section id="why-bellorzy">
        <div className="wrap c-why">
          <Sight />
          <div>
            <h2>Why Bellorzy?</h2>
            <p className="lead">We started as Let’s Cook. Then we outgrew the name.</p>
            {WHY.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
            <p className="c-ambition">Our ambition: from a student community in India to a global technology company.</p>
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
          <p className="lead">The people who lead Bellorzy.</p>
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

      <FounderLetter />

      {/* 5. Ask the owl */}
      <section className="o-night" id="ask-the-owl">
        <AskOwl taught={lessons} facts={{
          members: stats.community,
          articles: articles.length, projects: projects.length,
          events: [...events].sort((a, b) => (a.startsOn ?? "9").localeCompare(b.startsOn ?? "9")).map((e) => ({ id: e.id, title: e.title, when: e.dateLabel, where: e.location, about: e.summary, upcoming: e.status === "upcoming", own: e.kind === "own", link: e.link, pic: eventPic(e) ?? "/logo-midnight.svg" })),
          team: team.map((m) => ({ name: m.name, role: m.role, photo: m.photo, at: m.photoPosition ?? undefined })),
          values: BELIEFS.map(([t]) => t),
        }} />
      </section>

      {/* Get involved */}
      <section id="join">
        <div className="wrap">
          <h2>Be part of it</h2>
          <ul className="c-links">
            <li><Go href="/team#join"><h3>Join the team</h3><p>Technology, design, events or strategy.</p><span>Apply</span></Go></li>
            <li><Go href="/ambassador"><h3>Start a chapter</h3><p>Bring Bellorzy to your college.</p><span>Become an ambassador</span></Go></li>
            <li><Go href="/partner"><h3>Work with us</h3><p>Workshops, events and partnerships.</p><span>Partner with us</span></Go></li>
          </ul>
        </div>
      </section>
    </Page>
  );
}
