import { ArticleArt, PathIcon, type PathArt } from "@/components/Art";
import EventPhoto from "@/components/EventPhoto";
import Footer from "@/components/Footer";
import Go from "@/components/Go";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Next from "@/components/Next";
import JsonLd from "@/components/JsonLd";
import Partners from "@/components/Partners";
import Rows from "@/components/Rows";
import Shot from "@/components/Shot";
import { EventRows } from "@/components/site/EventRows";
import { when } from "@/components/site/Byline";
import { getArticles, getEvents, getProjects, getStats } from "@/lib/data";
import { pastOf, upcomingOf } from "@/lib/events";
import { impactOf } from "@/lib/impact";
import { EXAM } from "@/lib/owl/knowledge/results";
import { photosOf } from "@/lib/photos";
import { SERVICES } from "@/lib/services";
import { showcaseOf } from "@/lib/showcase";
import { abs } from "@/lib/seo";
import { site } from "@/lib/site";
import { SOCIAL } from "@/lib/social";
import type { ArticleRow } from "@/lib/data";

// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const paths: [PathArt, string, string, string][] = [
  ["students", "Students", "Find an event", "/events"],
  ["builders", "Builders", "Explore Labs", "/labs"],
  ["colleges", "Colleges", "Plan a workshop", "/services/campus"],
  ["companies", "Companies", "See partnerships", "/services/partners"],
];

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

/** One presentation for each part of Bellorzy. The details live on the part's own page. */
export default async function Home() {
  const [events, articles, projects, stats] = await Promise.all([getEvents(), getArticles(), getProjects(), getStats()]);
  const next = upcomingOf(events)[0], past = pastOf(events), orbit = showcaseOf("codeorbit")!;
  const [crowd] = photosOf("corporate-glitch-26"), sign = photosOf("corporate-glitch-26")[1];
  const numbers = impactOf(stats, events, projects);

  return (
    <div className="home">
      <JsonLd data={{ "@graph": [
        { "@type": "Organization", "@id": `${site.url}/#org`, name: "Bellorzy", alternateName: "Let’s Cook", url: site.url, logo: abs("/favicon-512.png"), slogan: "See the Unseen", description: site.about, email: site.email, sameAs: SOCIAL.filter((x) => x.k !== "mail").map((x) => x.u) },
        { "@type": "WebSite", url: site.url, name: "Bellorzy", publisher: { "@id": `${site.url}/#org` }, inLanguage: "en-IN" },
      ] }} />
      <Header />
      <main id="main">
        <Hero />

        {/* Who are you? The first button in the hero comes here. */}
        <section id="start" aria-labelledby="paths">
          <div className="wrap n-who">
            <h2 id="paths">Where would you like to start?</h2>
            <ul>{paths.map(([art, who, go, href]) => <li key={who}><Go href={href}><PathIcon kind={art} /><h3>{who}</h3><span>{go}</span></Go></li>)}</ul>
          </div>
        </section>

        {/* Products: one app, shown large */}
        <section className="n-night" aria-labelledby="product">
          <div className="wrap n-show">
            <h2 id="product">CodeOrbit</h2>
            <p className="n-big">{orbit.tagline}</p>
            <p>{orbit.promise}</p>
            <div className="actions"><Go className="button" href="/products/codeorbit">Explore CodeOrbit</Go><Go className="n-link" href={orbit.live}>Open the app</Go></div>
            <Shot name={orbit.screens[0].name} alt={orbit.screens[0].alt} sizes="(max-width: 1100px) 92vw, 1000px" />
          </div>
        </section>

        {/* Services: words and links */}
        <section aria-labelledby="services">
          <div className="wrap is-left">
            <div className="n-top"><h2 id="services">Bellorzy Services</h2><p className="lead">Hands-on technology workshops, speaker sessions and event partnerships for colleges and organisations.</p></div>
            <Rows items={SERVICES.map((x) => ({ title: x.name, text: x.short, href: `/services/${x.slug}`, go: `Discover ${x.name[0].toLowerCase()}${x.name.slice(1)}` }))} />
            <p className="n-links"><Go className="x-link" href="/services">Discover all our services</Go><Go className="x-link" href="/services/case-studies">See our previous work</Go></p>
          </div>
        </section>

        {/* Labs: something we made, answering for itself */}
        <section className="mist is-sky" aria-labelledby="labs">
          <div className="wrap is-left split is-even">
            <div>
              <h2 id="labs">Bellorzy Labs</h2>
              <p className="lead">Where we build and release software in the open. We wrote this owl ourselves. On its first test, it got {EXAM.right}% of {EXAM.questions} questions right.</p>
              <p className="n-links"><Go className="x-link" href="/labs">Explore Bellorzy Labs</Go><Go className="x-link" href="/labs/ask-the-owl">See how we test the owl</Go></p>
            </div>
            <div className="n-talk" role="group" aria-label="A real answer from Ask the Owl">
              <p>I can’t code, can I join?</p>
              <p>Yes. You don’t need to know coding to join. Our workshops start from the basics.</p>
              <Go className="x-link" href="/about#ask-the-owl">Ask the Owl something else</Go>
            </div>
          </div>
        </section>

        {/* Events: a real photograph, edge to edge */}
        <section className="n-photo" aria-label="At an event"><EventPhoto photo={crowd} sizes="100vw" /><p>Corporate Glitch’26, at Paytm in Noida. We were a community partner.</p></section>
        <section aria-labelledby="events">
          <div className="wrap is-left split">
            <div>
              <h2 id="events">Bellorzy Events</h2>
              {next ? <p className="lead">Next up: {next.title}, {next.dateLabel}. {next.summary}</p> : <p className="lead">Workshops that start from zero, and hackathons with a team behind you. The next one is being planned.</p>}
              {next ? <p className="s-cta"><Go className="button" href={`/events/${next.id}`}>{next.link ? "Register" : "See the details"}</Go></p> : <p className="s-cta"><Go className="x-link" href="/join">Get event updates on WhatsApp</Go></p>}
            </div>
            <div><EventRows events={past.slice(0, 2)} /><Go className="x-link" href="/events">Explore all events</Go></div>
          </div>
        </section>

        {/* Community: one sentence */}
        <section className="mist is-warm" aria-labelledby="community">
          <div className="wrap n-people-say">
            <h2 id="community" className="n-say">Join {stats.community}+ students learning, building and sharing ideas.</h2>
            <p className="lead">Any college in India, any year. It is free, and you don’t need to code.</p>
            <div className="actions"><Go className="button" href="/community/join">Join Bellorzy</Go></div>
            <p className="n-links"><Go className="x-link" href="/community">Explore our community</Go><Go className="x-link" href="/ambassador">Become a campus ambassador</Go></p>
          </div>
        </section>

        {/* Articles */}
        <section aria-labelledby="read">
          <div className="wrap is-left">
            <div className="n-top"><h2 id="read">Bellorzy Articles</h2><p className="lead">What our members learn from building, competing and teaching.</p></div>
            <div className={`h-posts${articles.length < 2 ? " is-one" : ""}`}>
              {articles[0] && <Post a={articles[0]} big />}
              <div>{articles.length > 1 ? articles.slice(1, 3).map((a) => <Post key={a.id} a={a} />) : <div className="n-ask"><h3>What did you learn the hard way?</h3><p>Write it down for the next person. An editor reads every article before it goes live.</p><p><Go className="x-link" href="/articles/guidelines">Read the editorial guidelines</Go></p><p><Go className="x-link" href="/articles/new">Write an article</Go></p></div>}</div>
            </div>
            <Go className="x-link" href="/articles">Read all articles</Go>
          </div>
        </section>

        {/* Impact: numbers, and who can confirm them */}
        <section aria-labelledby="impact">
          <div className="wrap is-tight is-left">
            <h2 id="impact">Our impact</h2>
            <dl className="n-numbers">{numbers.map((x) => <div key={x.name}><dt>{x.name}</dt><dd>{x.n}{x.more}</dd></div>)}</dl>
            <p className="n-links"><Go className="x-link" href="/company/impact">Explore our impact</Go></p>
          </div>
        </section>
        <section aria-labelledby="partners"><div className="wrap is-tight"><h2 id="partners" className="n-small">Our community partners</h2><Partners /></div></section>

        {/* Where we are going */}
        <section className="mist" aria-labelledby="going">
          <div className="wrap">
            <h2 id="going">Where we are going</h2>
            <p className="lead">We started as a community. Services came next, and then software of our own.</p>
            <Next />
          </div>
        </section>

        {/* About */}
        <section aria-labelledby="about">
          <div className="wrap is-left n-side">
            <div>
              <h2 id="about">About Bellorzy</h2>
              <p className="lead">Bellorzy began as Let’s Cook, a <span style={{ whiteSpace: "nowrap" }}>student-led</span> initiative in India. Today, we’re building technology, creating learning experiences and exploring new possibilities.</p>
              <p className="n-links is-down"><Go className="x-link" href="/company/story">Read our story</Go><Go className="x-link" href="/team">Meet The Foundry</Go><Go className="x-link" href="/company/vision">Explore our vision</Go></p>
            </div>
            <figure><EventPhoto photo={sign} sizes="(max-width: 1000px) 92vw, 680px" /><figcaption>Our team at Corporate Glitch’26.</figcaption></figure>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
