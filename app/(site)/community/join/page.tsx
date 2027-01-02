import Faq from "@/components/Faq";
import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { COMMUNITY_FAQ } from "@/lib/faq";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/community/join", "Join Bellorzy", "Join the Bellorzy community on WhatsApp. It is free, and there is no form to fill in.");

export default function JoinPage() {
  return (
    <Page quiet title="Join Bellorzy" lead="It is free, it is on WhatsApp, and there is no form to fill in." action={<Go className="x-btn" href="/join">Join on WhatsApp</Go>}>
      <JsonLd data={{ "@graph": [crumbs(["Community", "/community"], ["Join Bellorzy", "/community/join"])] }} />
      <section>
        <div className="wrap split">
          <h2>What to do first</h2>
          <ol className="x-steps"><li><h3>Say hello</h3><p>Your name, your college and one thing you want to learn or build.</p></li><li><h3>Read the group for a day</h3><p>You will see what people ask, and where you can help.</p></li><li><h3>Ask for what you need</h3><p>A teammate, feedback, or the answer to something you are stuck on.</p></li></ol>
        </div>
      </section>
      <section className="mist">
        <div className="wrap split">
          <h2>Before you join</h2>
          <dl className="ways"><div><dt>People will see your number</dt><dd>It is a WhatsApp group, so other members can see the number you join with.</dd></div><div><dt>There are a few rules</dt><dd>Be kind, be honest, give credit, and don’t spam. <Go className="x-inline" href="/guidelines">Read the guidelines</Go></dd></div><div><dt>You can leave at any time</dt><dd>Nobody will ask why.</dd></div></dl>
        </div>
      </section>
      <section><div className="wrap split"><h2>Questions</h2><Faq items={COMMUNITY_FAQ} /></div></section>
      <section className="mist"><div className="wrap is-slim n-two"><div><h2>Not on WhatsApp?</h2><p>Follow us somewhere else.</p><Go className="x-link" href="/links">See our social channels</Go></div><div><h2>Want to help run it?</h2><p>That is the team, and it has its own form.</p><Go className="x-link" href="/team/join">Join the team</Go></div></div></section>
    </Page>
  );
}
