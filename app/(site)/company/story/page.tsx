import EventPhoto from "@/components/EventPhoto";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Shot from "@/components/Shot";
import { getEvents } from "@/lib/data";
import { pastOf } from "@/lib/events";
import { photosOf } from "@/lib/photos";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/company/story", "Our story", "How a student group called Let’s Cook became Bellorzy: the first workshop, the first hackathon, the first app and the new name.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function StoryPage() {
  const [everyone, sign] = photosOf("corporate-glitch-26"), orbit = showcaseOf("codeorbit")!;
  // Anything after the events told below shows up at the end by itself.
  const told = ["origin", "artifact", "corporate-glitch-26", "ravenx-2026"], later = pastOf(await getEvents()).filter((e) => !told.includes(e.id) && (e.startsOn ?? "") > "2026-11-26").reverse();
  return (
    <Page quiet title="From Let’s Cook to Bellorzy" lead="A short story, so far. Open any event to read what happened there.">
      <JsonLd data={{ "@graph": [crumbs(["Company", "/about"], ["Our story", "/company/story"])] }} />
      <article className="n-story">
        <section><p className="n-when">2026</p><div><h2>It started as Let’s Cook</h2><p>Let’s Cook was a group for students who wanted to learn and build things together, instead of alone. That part has never changed.</p></div></section>
        <section><p className="n-when">10 October 2026</p><div><h2>The first workshop</h2><p>We called it <Go className="x-inline" href="/events/origin">Origin</Go>. It was six hours online about how hackathons really work: how to pick a problem, cut it down to something you can finish, and pitch it. Then everyone tried it in an ideathon.</p></div></section>
        <section><p className="n-when">7 November 2026</p><div><h2>The first software</h2><p>When you learn to code, it is hard to see that you are getting better. So we built <Go className="x-inline" href="/products/codeorbit">CodeOrbit</Go>. It has no account and no server, and its code is open. That same day, a developer from outside our team sent in a fix.</p></div><figure><Shot name={orbit.image.name} alt={orbit.image.alt} sizes="(max-width: 1100px) 92vw, 1000px" /></figure></section>
        <section><p className="n-when">21 and 22 November 2026</p><div><h2>Two events in two days</h2><p>On Saturday we were at Paytm’s office in Noida, as community partner for <Go className="x-inline" href="/events/corporate-glitch-26">Corporate Glitch’26</Go>. More than 100 registrations came through us, and one of our own teams competed.</p><p>On Sunday we taught <Go className="x-inline" href="/events/artifact">Artifact</Go>. Students built their own portfolio from an empty project, and put it online the same day.</p></div><figure><EventPhoto photo={everyone} sizes="(max-width: 1100px) 92vw, 1000px" /><figcaption>Corporate Glitch’26, in Noida.</figcaption></figure></section>
        <section><p className="n-when">26 November 2026</p><div><h2>A partnership in writing</h2><p>Hack4Tech ran <Go className="x-inline" href="/events/ravenx-2026">RavenX 2026</Go>, an all-girls hackathon. We were their community partner, under a signed agreement.</p></div></section>
        <section><p className="n-when">December 2026</p><div><h2>A name that could grow</h2><p>By the end of the year we were teaching, partnering and shipping software. We needed a name that could grow with that. So we became Bellorzy.</p><p>The owl came with it. It notices what others overlook, and that is the job: to see what is missing, and build it. <strong>See the Unseen.</strong></p></div><figure className="is-half"><EventPhoto photo={sign} sizes="(max-width: 1100px) 92vw, 560px" /><figcaption>Some of us, before the new name.</figcaption></figure></section>
        {later.map((e) => <section key={e.id}><p className="n-when">{e.dateLabel}</p><div><h2>{e.title}</h2><p>{e.summary} <Go className="x-inline" href={`/events/${e.id}`}>Read what happened</Go></p></div></section>)}
      </article>
      <section className="mist"><div className="wrap is-slim n-two"><div><h2>What comes next</h2><p>Where we want to take it, and what is still only a plan.</p><Go className="x-link" href="/company/vision">Read our vision</Go></div><div><h2>Who is behind it</h2><p>The students who lead Bellorzy.</p><Go className="x-link" href="/team">Meet The Foundry</Go></div></div></section>
    </Page>
  );
}
