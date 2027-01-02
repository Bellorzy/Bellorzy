import { Fragment } from "react";
import { ArticleArt, PartnershipArt, PathIcon, WorkshopArt, type PathArt } from "@/components/Art";
import EventPhoto from "@/components/EventPhoto";
import Featured from "@/components/Featured";
import Footer from "@/components/Footer";
import Go from "@/components/Go";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Next from "@/components/Next";
import JsonLd from "@/components/JsonLd";
import Partners from "@/components/Partners";
import Proof from "@/components/Proof";
import { when } from "@/components/site/Byline";
import { getArticles, getEvents, getProjects } from "@/lib/data";
import { photosOf } from "@/lib/photos";
import { showcaseOf } from "@/lib/showcase";
import { abs } from "@/lib/seo";
import { site } from "@/lib/site";
import { SOCIAL } from "@/lib/social";
import type { ArticleRow } from "@/lib/data";

// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const paths: [PathArt, string, string, string, string][] = [
  ["students", "Students", "Discover workshops and events that start from zero.", "Find an event", "/events"],
  ["builders", "Builders", "Build software, contribute, or show what you made.", "Visit Labs", "/labs"],
  ["colleges", "Colleges", "Bring a practical workshop to your campus.", "Plan a workshop", "/services/campus"],
  ["companies", "Companies", "Partner on an event and reach students who build.", "See partnerships", "/services/partners"],
];

const byDate = (a: { startsOn: string | null }, b: { startsOn: string | null }) => (b.startsOn ?? "").localeCompare(a.startsOn ?? "");

function Post({ a, big }: { a: ArticleRow; big?: boolean }) {
  return (
    <Go className={`h-post ${big ? "is-big" : ""}`} href={`/articles/${a.slug}`}>
      <div className="h-post-pic">{a.coverUrl ? <img src={a.coverUrl} alt="" loading="lazy" /> : <ArticleArt />}</div>
      <div>
        {a.tags[0] && <p className="h-tag">{a.tags[0][0].toUpperCase() + a.tags[0].slice(1)}</p>}
        <h3>{a.title}</h3>
        {big && a.subtitle && <p>{a.subtitle}</p>}
        <small>{a.authorName}<br />{when(a.publishedAt)}, {a.readMinutes} min read</small>
      </div>
    </Go>
  );
}

export default async function Home() {
  const [events, articles, projects] = await Promise.all([getEvents(), getArticles(), getProjects()]);
  const past = events.filter((e) => e.status === "past").sort(byDate);
  const own = past.filter((e) => e.kind === "own");
  const onCampus = own.find((e) => !/online/i.test(e.location));
  const partner = past.find((e) => e.kind === "partner"); // The latest one, by date.
  const shot = past.find((e) => e.kind === "partner" && photosOf(e.id).length); // The one we have a photo of.
  const next = events.filter((e) => e.status === "upcoming").sort((a, b) => (a.startsOn ?? "9").localeCompare(b.startsOn ?? "9"))[0];
  const shown = past.slice(0, 3);
  const lead = projects.find((p) => showcaseOf(p.slug));
  const show = showcaseOf(lead?.slug);

  return (
    <div className="home">
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": `${site.url}/#org`, name: "Bellorzy", alternateName: "Let’s Cook", url: site.url, logo: abs("/favicon-512.png"), slogan: "See the Unseen", description: site.about, email: site.email, sameAs: SOCIAL.filter((x) => x.k !== "mail").map((x) => x.u) },
        { "@type": "WebSite", url: site.url, name: "Bellorzy", publisher: { "@id": `${site.url}/#org` }, inLanguage: "en-IN" },
      ] }} />
      <Header />
      <main id="main">
        {/* Main introduction */}
        <Hero />

        {/* Choose your path. The first button in the hero comes here. */}
        <section id="start" aria-labelledby="paths">
          <div className="wrap">
            <h2 id="paths">Where would you like to start?</h2>
            <ul className="h-paths">
              {paths.map(([art, who, what, go, href]) => (
                <li key={who}><Go href={href}><PathIcon kind={art} /><h3>{who}</h3><p>{what}</p><span>{go}</span></Go></li>
              ))}
            </ul>
          </div>
        </section>

        {/* A real photograph */}
        <section className="h-photo-only" aria-label="At an event"><div className="wrap is-tight">
          {shot && photosOf(shot.id)[0] && (
            <figure className="h-photo">
              <EventPhoto photo={photosOf(shot.id)[0]} sizes="(max-width: 1240px) 92vw, 1160px" />
              <figcaption>{shot.title}, {shot.location}. We were a community partner.</figcaption>
            </figure>
          )}
        </div></section>

        {/* Inside Labs */}
        <section className="mist" aria-labelledby="labs">
          <div className="wrap">
            <h2 id="labs">Bellorzy Labs</h2>
            <p className="lead">Where we experiment, build and release software in the open.</p>
            {lead && show && (
              <Featured title={lead.title} repo={lead.repoUrl} s={show} />
            )}
            <ul className="h-join">
              {show && <li><a href={show.issues} target="_blank" rel="noreferrer"><h3>Make your first contribution</h3><p>Pick a good first issue in {lead!.title}. Each one says what to change and when it is done.</p><span>See good first issues</span></a></li>}
              <li><Go href="/projects/new"><h3>Build in pairs</h3><p>Two people, one small useful thing. Finish it with a teammate, write down who did what, and get credit for both of you.</p><span>Add your project</span></Go></li>
            </ul>
            <div className="h-more"><Go className="h-go" href="/labs">Explore Labs</Go><Go className="h-go" href="/projects">Explore projects</Go></div>
          </div>
        </section>

        {/* Services */}
        <section aria-labelledby="services">
          <div className="wrap">
            <h2 id="services">Work with Bellorzy</h2>
            <p className="lead">Two ways to bring practical learning, and students who want it, to your campus or event.</p>
            <div className="h-pair">
              <article>
                <div className="h-pair-art"><WorkshopArt /></div>
                <p className="h-tag">For colleges</p>
                <h3>Campus workshops</h3>
                <p>Practical sessions where every student builds something before they leave.</p>
                <ul><li>Git and GitHub, web development or AI tools</li><li>Beginner-first, with laptops open</li><li>We bring the speakers and the material</li></ul>
                {onCampus ? (
                  <p>Taught at {onCampus.location}: <Go href={`/events/${onCampus.id}`}>{onCampus.title}</Go>.</p>
                ) : own.length > 0 && (
                  <p>Taught online so far: {own.slice(0, 2).map((e, i) => <Fragment key={e.id}>{i > 0 && " and "}<Go href={`/events/${e.id}`}>{e.title}</Go></Fragment>)}.</p>
                )}
                <Go className="button" href="/services/campus">Plan a workshop</Go>
              </article>
              <article>
                <div className="h-pair-art is-warm"><PartnershipArt /></div>
                <p className="h-tag">For organisers and companies</p>
                <h3>Event partnerships</h3>
                <p>We put your hackathon in front of students who build, and bring teams to take part.</p>
                <ul><li>Promotion across our community</li><li>Help for teams, from sign-up to demo</li><li>Members on the floor on the day</li></ul>
                {partner && <p>Latest partnership: <Go href={`/events/${partner.id}`}>{partner.title}</Go>.</p>}
                {shot && shot !== partner && <p>Featured: <Go href={`/events/${shot.id}`}>{shot.title}</Go>{shot.id === "corporate-glitch-26" && ", with more than 100 registrations through us"}.</p>}
                <Go className="button is-line" href="/services/partners">Discuss a partnership</Go>
              </article>
            </div>
          </div>
        </section>

        {/* Community partners */}
        <section aria-labelledby="partners">
          <div className="wrap is-tight">
            <h2 id="partners">Our community partners</h2>
            <Partners />
          </div>
        </section>

        {/* Next event */}
        <section aria-labelledby="next">
          <div className="wrap is-tight">
            {next ? (
              <div className={`h-event ${next.posterUrl ? "" : "is-plain"}`}>
                {next.posterUrl && <img src={next.posterUrl} alt={`Poster for ${next.title}`} loading="lazy" />}
                <div>
                  <p className="h-tag">Next event</p>
                  <h2 id="next">{next.title}</h2>
                  <p>{next.summary}</p>
                  <dl className="h-facts">
                    <div><dt>Date</dt><dd>{next.startsOn ? next.dateLabel : "To be announced"}</dd></div>
                    <div><dt>Where</dt><dd>{next.location || "To be announced"}</dd></div>
                    {next.format && <div><dt>Format</dt><dd>{next.format}</dd></div>}
                    <div><dt>Registration</dt><dd>{next.link ? "Open" : "Not open yet"}</dd></div>
                  </dl>
                  <div className="actions">
                    {next.link && <a className="button" href={next.link} target="_blank" rel="noreferrer">Register</a>}
                    <Go className={next.link ? "button is-line" : "button"} href={`/events/${next.id}`}>Event details</Go>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-strip">
                <div><h2 id="next">Upcoming events</h2><p>Our next event is in the works. Join our community to hear about registrations first.</p></div>
                <Go className="h-go" href="/join">Get event updates</Go>
              </div>
            )}
          </div>
        </section>

        {/* Work and results */}
        {shown.length > 0 && (
          <section aria-labelledby="work">
            <div className="wrap is-tight">
              <h2 id="work">What we have done</h2>
              <Proof events={shown} />
              <Go className="h-go" href="/events#past">All past events</Go>
            </div>
          </section>
        )}

        {/* Read and build */}
        <section aria-labelledby="read">
          <div className="wrap is-tight">
            <h2 id="read">Bellorzy Articles</h2>
            <p className="lead">What our members learn from building, competing and teaching.</p>
            <div className="h-posts">
              {articles[0] && <Post a={articles[0]} big />}
              <div>
                {articles.slice(1, 3).map((a) => <Post key={a.id} a={a} />)}
                {articles.length < 3 && (
                  <Go className="h-write" href="/articles/new">
                    <h3>Your article could be here</h3>
                    <p>Write about something you built, a hackathon you entered or an idea you finally understood. An editor reads every article before it goes live.</p>
                    <span>Write an article</span>
                  </Go>
                )}
              </div>
            </div>
            <Go className="h-go" href="/articles">Read all articles</Go>
          </div>
        </section>

        {/* Where we are going */}
        <section aria-labelledby="going">
          <div className="wrap">
            <h2 id="going">Where we are going</h2>
            <p className="lead">We started as a community. Services come next, and then products of our own.</p>
            <Next />
          </div>
        </section>

        {/* Closing invitation */}
        <section className="mist" aria-labelledby="closing">
          <div className="wrap">
            <h2 id="closing">Learn with us, or work with us</h2>
            <div className="actions">
              <Go className="button" href="/community">Join Bellorzy</Go>
              <Go className="button is-line" href="/partner">Partner with us</Go>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
