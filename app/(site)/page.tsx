import Footer from "@/components/Footer";
import Go from "@/components/Go";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Owl from "@/components/Owl";
import Results from "@/components/Results";
import { getArticles, getEvents, getProjects } from "@/lib/data";

// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const paths = [
  ["Students", "Join a workshop that starts from zero.", "Find an event", "/events"],
  ["Builders", "Work on a project, or show one you made.", "Visit Labs", "/labs"],
  ["Colleges", "Bring a hands-on session to your campus.", "Plan a workshop", "/services/campus"],
  ["Companies", "Reach students through our community.", "See our services", "/services"],
] as const;

const byDate = (a: { startsOn: string | null }, b: { startsOn: string | null }) => (b.startsOn ?? "").localeCompare(a.startsOn ?? "");

export default async function Home() {
  const [events, articles, projects] = await Promise.all([getEvents(), getArticles(), getProjects()]);
  const past = events.filter((e) => e.status === "past").sort(byDate);
  const own = past.filter((e) => e.kind === "own");
  const onCampus = own.find((e) => !/online/i.test(e.location));
  const partnered = past.filter((e) => e.kind === "partner");
  const upcoming = events.find((e) => e.status === "upcoming");
  const event = upcoming ?? own[0]; // With nothing coming up, show the last recap.
  const article = articles[0];
  const project = projects.find((p) => p.official) ?? projects[0];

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
        <section className="h-services" aria-labelledby="services">
          <div className="wrap h-top">
            <h2 id="services">Services for colleges and organisers</h2>
            <p className="lead">We teach the workshop, or help you fill the hackathon. You talk to the students who do the work.</p>
          </div>
          <div className="h-halves">
            <article className="is-dark">
              <h3>Campus workshops</h3>
              <p>Hands-on sessions for beginners, with laptops open. We bring the people and the material.</p>
              {onCampus && <p className="h-proof">Already done: <Go href={`/events/${onCampus.id}`}>{onCampus.title}</Go> at {onCampus.location}, {onCampus.dateLabel}.</p>}
              <Go className="h-go" href="/services/campus">Bring one to your campus</Go>
            </article>
            <article className="is-blue">
              <h3>Event partnerships</h3>
              <p>We tell our community about your event and bring teams to take part.</p>
              {partnered[0] && <p className="h-proof">Already done: community partner for <Go href={`/events/${partnered[0].id}`}>{partnered[0].title}</Go>, {partnered[0].location}.</p>}
              <Go className="h-go" href="/services/partners">Discuss a partnership</Go>
            </article>
          </div>
        </section>

        {/* 04 Next event */}
        {event && (
          <section className="light" aria-labelledby="next">
            <div className="wrap h-event">
              <div>
                <p className="h-kind">{upcoming ? "Our next event" : "Our latest event"}</p>
                <h2 id="next">{event.title}</h2>
                <p className="lead">{event.description || event.summary}</p>
              </div>
              <div>
                <dl>
                  <div><dt>Date</dt><dd>{upcoming && !event.startsOn ? "To be announced" : event.dateLabel}</dd></div>
                  <div><dt>Place</dt><dd>{event.location}</dd></div>
                  <div><dt>Format</dt><dd>{event.format}</dd></div>
                  <div><dt>Our role</dt><dd>{event.kind === "own" ? "Organiser" : "Community partner"}</dd></div>
                </dl>
                <div className="actions">
                  <Go className="button" href={`/events/${event.id}`}>{upcoming ? "Event details" : "Read the recap"}</Go>
                  {upcoming && !event.startsOn && <a className="text-button" href="/join" target="_blank" rel="noreferrer">Hear the date first on WhatsApp</a>}
                </div>
                <Go className="x-link" href="/events">All events</Go>
              </div>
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

        {/* 06 Read and build */}
        {article && (
          <section className="mist" aria-labelledby="read">
            <div className="wrap h-read">
              <h2 id="read">From our articles</h2>
              <div>
                <h3><Go href={`/articles/${article.slug}`}>{article.title}</Go></h3>
                {article.subtitle && <p className="lead">{article.subtitle}</p>}
                <p className="h-by">{article.authorName}, {article.readMinutes} min read</p>
                <Go className="x-link" href="/articles">Read all articles</Go>
              </div>
            </div>
          </section>
        )}

        {/* 07 Inside Labs */}
        {project && (
          <section className="light" aria-labelledby="labs">
            <div className="wrap">
              <div className="h-top">
                <h2 id="labs">Inside Bellorzy Labs</h2>
                <p className="lead">Labs is where our members build things in the open.</p>
              </div>
              <div className="h-cols">
                <article>
                  <h3>{project.title}</h3>
                  <p>{project.tagline} New contributors are welcome.</p>
                  <Go className="h-go" href={`/projects/${project.slug}`}>See the project</Go>
                  {project.repoUrl && <a className="h-go" href={`${project.repoUrl}/issues`} target="_blank" rel="noreferrer">Pick a first task on GitHub</a>}
                </article>
                <article>
                  <h3>Build something in pairs</h3>
                  <p>Find one teammate and make one small thing that works. Write down what each of you did, so you both get the credit.</p>
                  <Go className="h-go" href="/projects/new">Add your project</Go>
                </article>
              </div>
            </div>
          </section>
        )}

        {/* 08 Work and results */}
        {own.length > 0 && (
          <section className="mist" aria-labelledby="work">
            <div className="wrap">
              <div className="h-top">
                <h2 id="work">What we have done so far</h2>
                <Go className="x-link" href="/events#past">All past events</Go>
              </div>
              <div className="h-cols">
                {own.slice(0, 2).map((e) => (
                  <article key={e.id}>
                    <p className="h-kind">{e.dateLabel}, {e.location}</p>
                    <h3><Go href={`/events/${e.id}`}>{e.title}</Go></h3>
                    <p>{e.description || e.summary}</p>
                    <p className="h-proof">Organised by Bellorzy</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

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
