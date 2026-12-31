import { Fragment } from "react";
import Art, { artFor, type ArtKind } from "@/components/Art";
import EventPhoto from "@/components/EventPhoto";
import Footer from "@/components/Footer";
import Go from "@/components/Go";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Owl from "@/components/Owl";
import Rail from "@/components/Rail";
import Results from "@/components/Results";
import { getArticles, getEvents, getProjects } from "@/lib/data";
import { photosOf, type Photo } from "@/lib/photos";

// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const paths = [
  ["Students", "Join a workshop that starts from zero.", "Find an event", "/events"],
  ["Builders", "Work on a project, or show one you made.", "Visit Labs", "/labs"],
  ["Colleges", "Bring a hands-on session to your campus.", "Plan a workshop", "/services/campus"],
  ["Companies", "Reach students through our community.", "See our services", "/services"],
] as const;

const byDate = (a: { startsOn: string | null }, b: { startsOn: string | null }) => (b.startsOn ?? "").localeCompare(a.startsOn ?? "");

/** One card in a sliding row. The label says what it is, and the whole card is the link. */
function Card({ kind, image, photo, label, title, text, go, href }: { kind: ArtKind; image?: string | null; photo?: Photo; label: string; title: string; text: string; go: string; href: string }) {
  const inside = (
    <>
      <div className="card-pic">{photo ? <EventPhoto photo={photo} sizes="372px" /> : image ? <img src={image} alt="" loading="lazy" /> : <Art kind={kind} />}</div>
      <p className="card-label">{label}</p>
      <h3>{title}</h3>
      <p>{text}</p>
      <span>{go}</span>
    </>
  );
  return <li className="card">{href.startsWith("http") ? <a href={href} target="_blank" rel="noreferrer">{inside}</a> : <Go href={href}>{inside}</Go>}</li>;
}

export default async function Home() {
  const [events, articles, projects] = await Promise.all([getEvents(), getArticles(), getProjects()]);
  const past = events.filter((e) => e.status === "past").sort(byDate);
  const own = past.filter((e) => e.kind === "own");
  const onCampus = own.find((e) => !/online/i.test(e.location));
  const partnered = past.filter((e) => e.kind === "partner");
  const upcoming = events.find((e) => e.status === "upcoming");
  const event = upcoming ?? own[0]; // With nothing coming up, show the last recap.
  const partnerPhoto = photosOf(partnered[0]?.id)[0];
  const starter = projects.find((p) => p.official && p.repoUrl);

  return (
    <div className="home">
      <Header />
      <main>
        {/* 01 Main introduction */}
        <Hero />

        {/* 02 Choose your path */}
        <section className="h-paths" aria-labelledby="paths">
          <h2 id="paths">Where would you like to start?</h2>
          <ul>
            {paths.map(([who, what, go, href]) => (
              <li key={who}><Go href={href}><h3>{who}</h3><p>{what}</p><span>{go}</span></Go></li>
            ))}
          </ul>
        </section>

        {/* 03 Services */}
        <section className="light" aria-labelledby="services">
          <div className="wrap">
            <div className="h-top">
              <h2 id="services">Services for colleges and organisers</h2>
              <p className="lead">We teach the workshop, or help you fill the hackathon. You talk to the students who do the work.</p>
            </div>
            <div className="h-pair">
              <article>
                <div className="card-pic"><Art kind="desks" /></div>
                <h3>Campus workshops</h3>
                <p>Hands-on sessions for beginners, with laptops open. We bring the people and the material.</p>
                {onCampus ? (
                  <p className="h-proof">Already done: <Go href={`/events/${onCampus.id}`}>{onCampus.title}</Go> at {onCampus.location}, {onCampus.dateLabel}.</p>
                ) : own.length > 0 && (
                  <p className="h-proof">Taught online so far: {own.slice(0, 2).map((e, i) => <Fragment key={e.id}>{i > 0 && " and "}<Go href={`/events/${e.id}`}>{e.title}</Go></Fragment>)}.</p>
                )}
                <Go className="button" href="/services/campus">Bring one to your campus</Go>
              </article>
              <article>
                <div className="card-pic">{partnerPhoto ? <EventPhoto photo={partnerPhoto} sizes="(max-width: 700px) 92vw, 640px" /> : <Art kind="rings" />}</div>
                <h3>Event partnerships</h3>
                <p>We tell our community about your event and bring teams to take part.</p>
                {partnered[0] && <p className="h-proof">Already done: community partner for <Go href={`/events/${partnered[0].id}`}>{partnered[0].title}</Go>, {partnered[0].location}.</p>}
                <Go className="button" href="/services/partners">Discuss a partnership</Go>
              </article>
            </div>
          </div>
        </section>

        {/* 04 Next event */}
        {event && (
          <section className="h-event" aria-labelledby="next">
            <div className="h-event-pic"><Art kind={artFor(`${event.title} ${event.summary}`)} /></div>
            <div className="h-event-text">
              <p className="h-kind">{upcoming ? "Our next event" : "Our latest event"}</p>
              <h2 id="next">{event.title}</h2>
              <p className="lead">{event.description || event.summary}</p>
              <dl>
                <div><dt>Date</dt><dd>{upcoming && !event.startsOn ? "To be announced" : event.dateLabel}</dd></div>
                <div><dt>Place</dt><dd>{event.location}</dd></div>
                <div><dt>Our role</dt><dd>{event.kind === "own" ? "Organiser" : "Community partner"}</dd></div>
              </dl>
              <div className="actions">
                <Go className="button is-light" href={`/events/${event.id}`}>{upcoming ? "Event details" : "Read the recap"}</Go>
                {upcoming && !event.startsOn && <a className="text-button" href="/join" target="_blank" rel="noreferrer">Hear the date first on WhatsApp</a>}
              </div>
              <Go className="h-go" href="/events">All events</Go>
            </div>
          </section>
        )}

        {/* 05 After the results */}
        <section className="dark" aria-labelledby="after">
          <div className="wrap">
            <h2 id="after">Most results stop at third place</h2>
            <Results />
            <div className="h-after">
              <p className="lead">We don’t. Any team can ask us for feedback, wherever it finished.</p>
              <div>
                <p>Send your demo link and the one thing you are stuck on. Someone from our core team will reply.</p>
                <Go className="button is-light" href="/contact?topic=mentoring">Request feedback</Go>
              </div>
            </div>
          </div>
        </section>

        <div className="h-rails">
          {/* 06 Read and build */}
          <section aria-labelledby="read">
            <Rail id="read" title="Articles" intro={<><p>What our members learned from building, competing and teaching.</p><Go className="h-go" href="/articles">Read all articles</Go></>}>
              {articles.slice(0, 6).map((a) => <Card key={a.id} kind="writing" image={a.coverUrl} label={`Article, ${a.readMinutes} min read`} title={a.title} text={a.subtitle || `By ${a.authorName}`} go="Read it" href={`/articles/${a.slug}`} />)}
              <Card kind="stage" label="Write for us" title="Tell people what you built" text="Build logs, event stories and simple guides are all welcome. An editor reads every one before it goes live." go="Write an article" href="/articles/new" />
            </Rail>
          </section>

          {/* 07 Inside Labs */}
          <section aria-labelledby="labs">
            <Rail id="labs" title="Bellorzy Labs" intro={<><p>Labs is where our members build things in the open. New contributors are welcome.</p><Go className="h-go" href="/labs">Visit Labs</Go></>}>
              {projects.slice(0, 5).map((p) => <Card key={p.id} kind={artFor(p.title, "orbit")} label={p.official ? "Open source, by Bellorzy" : `Project, by ${p.authorName}`} title={p.title} text={p.tagline} go="See the project" href={`/projects/${p.slug}`} />)}
              {starter && <Card kind="tasks" label="Starter task" title="Make your first contribution" text={`Pick an open issue in ${starter.title}, fix it and send a pull request.`} go="See open issues on GitHub" href={`${starter.repoUrl}/issues`} />}
              <Card kind="pair" label="Build in pairs" title="Make one small thing together" text="Find a teammate and finish something. Write down what each of you did, so you both get the credit." go="Add your project" href="/projects/new" />
            </Rail>
          </section>

          {/* 08 Work and results */}
          {past.length > 0 && (
            <section aria-labelledby="work">
              <Rail id="work" title="What we have done" intro={<><p>Workshops we ran, and hackathons we supported as a community partner.</p><Go className="h-go" href="/events#past">All past events</Go></>}>
                {[...own, ...partnered].slice(0, 6).map((e) => <Card key={e.id} photo={photosOf(e.id).at(-1)} kind={artFor(`${e.title} ${e.summary}`)} label={`${e.kind === "own" ? "Organised by us" : "Community partner"}, ${e.dateLabel}`} title={e.title} text={e.summary} go="Read more" href={`/events/${e.id}`} />)}
              </Rail>
            </section>
          )}
        </div>

        {/* 09 Closing invitation */}
        <section className="h-closing" aria-labelledby="closing">
          <div className="wrap">
            <h2 id="closing">Learn with us, or work with us</h2>
            <div className="actions">
              <Go className="button is-light" href="/community">Join Bellorzy</Go>
              <Go className="button is-line" href="/partner">Partner with us</Go>
            </div>
          </div>
          <Owl className="closing-owl" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
