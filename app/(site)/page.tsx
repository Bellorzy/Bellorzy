import { Fragment } from "react";
import EventPhoto from "@/components/EventPhoto";
import Footer from "@/components/Footer";
import Go from "@/components/Go";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Partners from "@/components/Partners";
import Results from "@/components/Results";
import { getArticles, getEvents, getProjects } from "@/lib/data";
import { photosOf } from "@/lib/photos";

// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const paths = [
  ["Students", "Join a workshop that starts from zero.", "Find an event", "/events"],
  ["Builders", "Work on a project, or show one you made.", "Visit Labs", "/labs"],
  ["Colleges", "Bring a hands-on session to your campus.", "Plan a workshop", "/services/campus"],
  ["Companies", "Reach students through our community.", "See our services", "/services"],
] as const;

const byDate = (a: { startsOn: string | null }, b: { startsOn: string | null }) => (b.startsOn ?? "").localeCompare(a.startsOn ?? "");

/** One line in the Articles and Labs lists. */
function Row({ title, text, href }: { title: string; text: string; href: string }) {
  const inside = <><h3>{title}</h3><p>{text}</p></>;
  return <li>{href.startsWith("http") ? <a href={href} target="_blank" rel="noreferrer">{inside}</a> : <Go href={href}>{inside}</Go>}</li>;
}

export default async function Home() {
  const [events, articles, projects] = await Promise.all([getEvents(), getArticles(), getProjects()]);
  const past = events.filter((e) => e.status === "past").sort(byDate);
  const own = past.filter((e) => e.kind === "own");
  const onCampus = own.find((e) => !/online/i.test(e.location));
  const partner = past.find((e) => e.kind === "partner" && photosOf(e.id).length) ?? past.find((e) => e.kind === "partner");
  const partnerPhoto = photosOf(partner?.id)[0];
  const next = events.find((e) => e.status === "upcoming");
  const shown = past.filter((e) => photosOf(e.id).length).slice(0, 3); // Only events with a real picture. The rest are on /events.
  const starter = projects.find((p) => p.official && p.repoUrl);

  return (
    <div className="home">
      <Header />
      <main>
        {/* 01 Main introduction */}
        <Hero />

        {/* 02 Choose your path */}
        <section aria-labelledby="paths">
          <div className="wrap">
            <h2 id="paths">Where would you like to start?</h2>
            <ul className="h-paths">
              {paths.map(([who, what, go, href]) => (
                <li key={who}><Go href={href}><h3>{who}</h3><p>{what}</p><span>{go}</span></Go></li>
              ))}
            </ul>
          </div>
        </section>

        {/* 03 Services */}
        <section aria-labelledby="services">
          <div className="wrap is-tight">
            {partner && partnerPhoto && (
              <figure className="h-photo">
                <EventPhoto photo={partnerPhoto} sizes="(max-width: 1240px) 92vw, 1160px" />
                <figcaption>{partner.title}, {partner.location}. We were a community partner.</figcaption>
              </figure>
            )}
            <h2 id="services">For colleges and organisers</h2>
            <p className="lead">We teach the workshop, or help you fill the hackathon.</p>
            <div className="h-pair">
              <article>
                <h3>Campus workshops</h3>
                <p>Hands-on sessions for beginners, with laptops open. We bring the people and the material.</p>
                {onCampus ? (
                  <p>We did this with <Go href={`/events/${onCampus.id}`}>{onCampus.title}</Go> at {onCampus.location}.</p>
                ) : own.length > 0 && (
                  <p>Taught online so far: {own.slice(0, 2).map((e, i) => <Fragment key={e.id}>{i > 0 && " and "}<Go href={`/events/${e.id}`}>{e.title}</Go></Fragment>)}.</p>
                )}
                <Go className="h-go" href="/services/campus">Bring one to your campus</Go>
              </article>
              <article>
                <h3>Event partnerships</h3>
                <p>We tell our community about your event and bring teams to take part.</p>
                {partner && <p>We did this for <Go href={`/events/${partner.id}`}>{partner.title}</Go> in {partner.location.split(", ").at(-1)}.</p>}
                <Go className="h-go" href="/services/partners">Discuss a partnership</Go>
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

        {/* 04 Next event */}
        <section className="mist" aria-labelledby="next">
          <div className="wrap">
            {next ? (
              <>
                <h2 id="next">{next.title}</h2>
                <p className="lead">{next.summary}</p>
                <dl className="h-facts">
                  <div><dt>Date</dt><dd>{next.startsOn ? next.dateLabel : "To be announced"}</dd></div>
                  <div><dt>Place</dt><dd>{next.location}</dd></div>
                  <div><dt>Our role</dt><dd>{next.kind === "own" ? "Organiser" : "Community partner"}</dd></div>
                </dl>
                <Go className="button" href={`/events/${next.id}`}>Event details</Go>
              </>
            ) : (
              <>
                <h2 id="next">Our next event is being planned</h2>
                <p className="lead">We share dates in our WhatsApp community first.</p>
                <a className="button" href="/join" target="_blank" rel="noreferrer">Get the date on WhatsApp</a>
              </>
            )}
          </div>
        </section>

        {/* 05 After the results */}
        <section aria-labelledby="after">
          <div className="wrap">
            <h2 id="after">Most results stop at third place</h2>
            <p className="lead">We don’t. Any team can ask us for feedback, wherever it finished.</p>
            <Results />
            <p className="h-note">Send your demo link and the one thing you are stuck on. Someone from our core team will reply.</p>
            <Go className="button" href="/contact?topic=mentoring">Request feedback</Go>
          </div>
        </section>

        {/* 06 Read and build, 07 Inside Labs */}
        <section>
          <div className="wrap is-tight h-lists">
            <section aria-labelledby="read">
              <h2 id="read">Articles</h2>
              <ul>
                {articles.slice(0, 2).map((a) => <Row key={a.id} title={a.title} text={a.subtitle || `By ${a.authorName}`} href={`/articles/${a.slug}`} />)}
                <Row title="Write for us" text="Tell people what you built. An editor reads every article before it goes live." href="/articles/new" />
              </ul>
              <Go className="h-go" href="/articles">Read all articles</Go>
            </section>
            <section aria-labelledby="labs">
              <h2 id="labs">Labs</h2>
              <ul>
                {projects.slice(0, 1).map((p) => <Row key={p.id} title={p.title} text={p.tagline} href={`/projects/${p.slug}`} />)}
                {starter && <Row title="Make your first contribution" text={`Pick an open issue in ${starter.title}, fix it and send a pull request.`} href={`${starter.repoUrl}/issues`} />}
                <Row title="Build in pairs" text="Finish one small thing with a teammate, and credit you both." href="/projects/new" />
              </ul>
              <Go className="h-go" href="/labs">Visit Labs</Go>
            </section>
          </div>
        </section>

        {/* 08 Work and results */}
        {shown.length > 0 && (
          <section aria-labelledby="work">
            <div className="wrap is-tight">
              <h2 id="work">What we have done</h2>
              <ul className="h-cards">
                {shown.map((e) => (
                  <li key={e.id}>
                    <Go href={`/events/${e.id}`}>
                      <EventPhoto photo={photosOf(e.id).at(-1)!} sizes="(max-width: 760px) 92vw, 370px" />
                      <h3>{e.title}</h3>
                      <p>{e.summary}</p>
                      <small>{e.kind === "own" ? "Organised by us" : "Community partner"}, {e.dateLabel}</small>
                    </Go>
                  </li>
                ))}
              </ul>
              <Go className="h-go" href="/events#past">All past events</Go>
            </div>
          </section>
        )}

        {/* 09 Closing invitation */}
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
