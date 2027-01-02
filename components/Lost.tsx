import Go from "./Go";
import Page from "./Page";

/** When an address has no page. */
export default function Lost() {
  return (
    <Page title="We looked, and it isn’t here" lead="The page may have moved, or the link may be wrong." action={<div className="x-btn-row s-cta"><Go className="x-btn" href="/">Go to the homepage</Go><Go className="x-btn x-ghost" href="/about#ask-the-owl">Ask the Owl</Go></div>}>
      <section><div className="wrap is-slim s-others"><p>People often look for</p><Go className="x-link" href="/events">Events</Go><Go className="x-link" href="/labs">Labs</Go><Go className="x-link" href="/services">Services</Go><Go className="x-link" href="/community">Community</Go></div></section>
    </Page>
  );
}
