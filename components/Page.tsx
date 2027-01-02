import Footer from "./Footer";
import Header from "./Header";
import Owl from "./Owl";

/** Every page except the homepage. `title` adds the big heading with the owl looking over its edge. */
export default function Page({ title, lead, action, children }: {
  title?: string; lead?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="page">
      <Header />
      <main id="main">
        {title && (
          <section className="head">
            <div className="wrap">
              <h1>{title}</h1>
              {lead && <p>{lead}</p>}
              {action}
            </div>
            <Owl className="head-owl" />
          </section>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
}
