import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { crumbs, seo } from "@/lib/seo";
import { STAGES } from "@/lib/stages";

export const metadata = seo("/company/vision", "Our vision", "From a student community in India to a global technology company: what is real today, and what is still a plan.");

export default function VisionPage() {
  return (
    <Page quiet title="From a student community to a technology company" lead="That is the plan. Here is what is real today, and what is not yet.">
      <JsonLd data={{ "@graph": [crumbs(["Company", "/about"], ["Our vision", "/company/vision"])] }} />
      <section>
        <div className="wrap">
          <ol className="n-stages">
            {STAGES.map((s) => (
              <li key={s.name}>
                <div><h2>{s.name}</h2><p className="n-state">{s.when}</p></div>
                <dl><div><dt>Today</dt><dd>{s.today}</dd></div><div><dt>Next</dt><dd>{s.next}</dd></div></dl>
                <Go className="x-link" href={s.href}>{s.go}</Go>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="mist"><div className="wrap"><p className="n-say">We do it in this order on purpose. First people, then work we can be trusted with, then software, then products.</p></div></section>
      <section>
        <div className="wrap split">
          <h2>What will not change</h2>
          <dl className="ways"><div><dt>The community stays free</dt><dd>It is where everything else comes from.</dd></div><div><dt>We say what is not ready</dt><dd>If something is only an idea, we call it an idea.</dd></div><div><dt>We keep building in the open</dt><dd>So that students can learn from how we do it, mistakes included.</dd></div></dl>
        </div>
      </section>
      <section className="mist"><div className="wrap is-slim n-two"><div><h2>See it move</h2><p>The same four stages, as 96 dots on our homepage.</p><Go className="x-link" href="/#going">Open the roadmap</Go></div><div><h2>Help us get there</h2><p>As a member, a partner or part of the team.</p><Go className="x-link" href="/contact">Get in touch</Go></div></div></section>
    </Page>
  );
}
