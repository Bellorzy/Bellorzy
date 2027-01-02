import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Shot from "@/components/Shot";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/products", "Products", "Software made by Bellorzy for real problems. Start with CodeOrbit, a free study tracker for people learning to code.");

export default function ProductsPage() {
  const orbit = showcaseOf("codeorbit")!;
  return (
    <Page title="Products" lead="Tools for real problems. We start small, and we only list what you can use today.">
      <JsonLd data={{ "@graph": [crumbs(["Products", "/products"])] }} />
      <section className="n-night" aria-labelledby="orbit">
        <div className="wrap n-show">
          <h2 id="orbit">CodeOrbit</h2>
          <p className="n-big">{orbit.tagline}</p>
          <p>{orbit.promise}</p>
          <div className="actions"><Go className="button" href={orbit.live}>Open the app</Go><Go className="n-link" href="/products/codeorbit">Discover CodeOrbit</Go></div>
          <Shot name={orbit.screens[0].name} alt={orbit.screens[0].alt} sizes="(max-width: 1100px) 92vw, 1000px" first />
        </div>
      </section>
      <section>
        <div className="wrap split">
          <h2>What makes something a product here</h2>
          <dl className="ways">
            <div><dt>You can use it now</dt><dd>It is live, and it works without asking us for anything.</dd></div>
            <div><dt>It solves one problem</dt><dd>One that students told us about, or that we had ourselves.</dd></div>
            <div><dt>Someone looks after it</dt><dd>There is a name behind it, a place to report bugs and a list of what changed.</dd></div>
          </dl>
        </div>
      </section>
      <section className="mist">
        <div className="wrap is-slim n-two">
          <div><h2>Still being tried out</h2><p>Experiments and open-source work live in Labs until they are ready.</p><Go className="x-link" href="/labs">Explore Bellorzy Labs</Go></div>
          <div><h2>Things with the owl on them</h2><p>Hoodies and other merch, in our small shop.</p><Go className="x-link" href="/merch">See the merch</Go></div>
        </div>
      </section>
    </Page>
  );
}
