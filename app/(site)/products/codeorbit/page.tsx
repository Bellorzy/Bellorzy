import Faq from "@/components/Faq";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Shot from "@/components/Shot";
import { abs, crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/products/codeorbit", "CodeOrbit, a free study tracker", "Track what you learn, record the hours and watch each skill grow as a planet. Free, private and works offline.");

/** The product page: for people who want to use it. How it is built is on /projects/codeorbit. Both read lib/showcase.ts. */
export default function CodeOrbitPage() {
  const s = showcaseOf("codeorbit")!, [home, ...rest] = s.screens;
  return (
    <Page>
      <JsonLd data={{ "@graph": [crumbs(["Products", "/products"], ["CodeOrbit", "/products/codeorbit"]), {
        "@type": "SoftwareApplication", name: "CodeOrbit", description: s.about, url: s.live, applicationCategory: "EducationalApplication", operatingSystem: "Any, in a web browser",
        softwareVersion: s.releases[0].version, isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "INR" }, image: abs(`/assets/projects/${s.image.name}-800.webp`), author: s.contributors.map((name) => ({ "@type": "Person", name })),
      }, { "@type": "FAQPage", mainEntity: s.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] }} />
      <section className="n-night">
        <div className="wrap n-show">
          <h1>CodeOrbit</h1>
          <p className="n-big">{s.tagline}</p>
          <p>{s.promise}</p>
          <div className="actions"><Go className="button" href={s.live}>Open the app</Go><a className="n-link" href="#how">See how it works</a></div>
          <Shot name={home.name} alt={home.alt} sizes="(max-width: 1100px) 92vw, 1000px" first />
        </div>
      </section>
      <section><div className="wrap"><p className="n-say">Learning to code is slow, and it is hard to see that you are getting better. CodeOrbit keeps count, so you can.</p></div></section>
      <section id="features">
        <div className="wrap is-close">
          <h2 className="n-hide">Features</h2>
          <ul className="n-tour">
            {[{ ...home, name: "" }, ...rest].map((x) => <li key={x.title}>{x.name ? <Shot name={x.name} alt={x.alt} sizes="(max-width: 760px) 92vw, 640px" /> : <Planets />}<div><h3>{x.title}</h3><p>{x.text}</p></div></li>)}
          </ul>
        </div>
      </section>
      <section className="mist"><div className="wrap"><h2>Who it is for</h2><dl className="n-cols">{s.who.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section id="how">
        <div className="wrap n-phone">
          <div><h2>How it works</h2><ol className="x-steps s-gap">{s.start.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol><p className="s-gap x-muted">It works on phones too, and you can add it to your home screen.</p></div>
          <img src={s.phone.file} alt={s.phone.alt} width={780} height={1560} loading="lazy" decoding="async" />
        </div>
      </section>
      <section id="privacy" className="mist">
        <div className="wrap split">
          <div><h2>Your data stays with you</h2><p className="lead">No account, no server and no tracking.</p></div>
          <dl className="ways">{s.data.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        </div>
      </section>
      <section id="questions"><div className="wrap split"><h2>Questions</h2><Faq items={s.faq} /></div></section>
      <section className="mist">
        <div className="wrap is-slim n-two">
          <div><h2>Start with one skill</h2><p>Or look around with sample data first.</p><Go className="x-btn s-cta" href={s.live}>Open the app</Go></div>
          <div><h2>Want to help build it?</h2><p>The code is open. See how it is made, and what needs doing.</p><Go className="x-link" href="/projects/codeorbit">See the engineering behind it</Go></div>
        </div>
      </section>
    </Page>
  );
}

/** The idea behind the app, drawn: skills as planets, bigger as you go. */
function Planets() {
  return (
    <svg className="n-shot n-planets" viewBox="0 0 800 450" aria-hidden="true">
      <rect width="800" height="450" fill="#0a1230" />
      <g fill="none" stroke="#2a3768" strokeWidth="1.5"><ellipse cx="400" cy="225" rx="120" ry="62" /><ellipse cx="400" cy="225" rx="215" ry="112" /><ellipse cx="400" cy="225" rx="315" ry="164" /></g>
      <circle cx="400" cy="225" r="30" fill="#fff" />
      <circle cx="496" cy="262" r="10" fill="#9fb0e6" /><circle cx="292" cy="198" r="15" fill="#1fa2ff" /><circle cx="560" cy="150" r="22" fill="#2b55ff" /><circle cx="236" cy="298" r="26" fill="#fff" /><circle cx="690" cy="288" r="36" fill="#1fa2ff" /><circle cx="176" cy="110" r="12" fill="#ff7a47" />
    </svg>
  );
}
