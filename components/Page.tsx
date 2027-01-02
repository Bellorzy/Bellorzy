import Footer from "./Footer";
import Header from "./Header";
import Owl from "./Owl";
import SectionBar from "./SectionBar";

/**
 * Every page except the homepage. `title` adds the big heading. The owl looks over its edge on the front page of each part of the site;
 * `quiet` leaves it out, for the pages below that one. `tint` puts a light blue band behind a quiet title.
 */
export default function Page({ title, lead, action, quiet, tint, children }: {
  title?: string; lead?: React.ReactNode; action?: React.ReactNode; quiet?: boolean; tint?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="page">
      <Header />
      <SectionBar />
      <main id="main">
        {title && (
          <section className={`head${quiet ? " is-quiet" : ""}${tint ? " is-tint" : ""}`}>
            <div className="wrap">
              <h1>{title}</h1>
              {lead && <p>{lead}</p>}
              {action}
            </div>
            {!quiet && <Owl className="head-owl" />}
          </section>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
}
