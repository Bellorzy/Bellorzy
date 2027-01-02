import Image from "next/image";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { getTeam } from "@/lib/data";
import { crumbs, seo } from "@/lib/seo";
import { showcaseOf } from "@/lib/showcase";

export const metadata = seo("/labs/contributors", "Contributors", "The people whose work is in Bellorzy’s open-source software, and how to become one of them.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

const COUNTS = [["Code", "A fix, a feature or a test."], ["Words", "A clearer guide, a better label or a translation."], ["Design", "An icon, a layout or a screenshot."], ["Testing", "A bug report that someone else can follow."]];

export default async function ContributorsPage() {
  const s = showcaseOf("codeorbit")!, team = await getTeam();
  return (
    <Page quiet title="Contributors" lead="Software is made by people. These are ours.">
      <JsonLd data={{ "@graph": [crumbs(["Labs", "/labs"], ["Contributors", "/labs/contributors"])] }} />
      <section>
        <div className="wrap">
          <h2>CodeOrbit</h2>
          <ul className="n-people">
            {s.contributors.map((name) => { const m = team.find((x) => x.name === name); return (
              <li key={name}>
                {m?.photo ? <Image src={m.photo} alt="" width={160} height={200} unoptimized={!m.photo.startsWith("/")} style={{ objectPosition: m.photoPosition ?? "center 25%" }} /> : <span aria-hidden="true">{name[0]}</span>}
                <div><h3>{name}</h3><p>{m ? `${m.role}, and contributor to CodeOrbit` : "Contributor to CodeOrbit"}</p></div>
              </li>
            ); })}
            {s.thanks.map((t) => <li key={t.name}><span aria-hidden="true">{t.name[1].toUpperCase()}</span><div><h3><Go className="x-inline" href={t.url}>{t.name}</Go></h3><p>{t.for}</p></div></li>)}
          </ul>
          <p className="s-gap"><Go className="x-link" href="https://github.com/Bellorzy/CodeOrbit/graphs/contributors">See every contribution on GitHub</Go></p>
        </div>
      </section>
      <section className="mist"><div className="wrap"><h2>What counts as a contribution</h2><dl className="n-cols">{COUNTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
      <section><div className="wrap is-slim s-end"><h2>Add your name</h2><Go className="x-btn" href="/labs/open-source">Make your first contribution</Go></div></section>
    </Page>
  );
}
