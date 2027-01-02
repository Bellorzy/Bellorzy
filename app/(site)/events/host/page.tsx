import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { HostForm } from "@/components/site/HostForm";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/events/host", "Host an event", "Bring a Bellorzy workshop, speaker or hackathon partnership to your college or community.");

export default function HostPage() {
  return (
    <Page quiet title="Host an event with us" lead="You have the students or the stage. We bring the session." action={<a className="x-btn" href="#enquiry">Plan an event</a>}>
      <JsonLd data={{ "@graph": [crumbs(["Events", "/events"], ["Host an event", "/events/host"])] }} />
      <section>
        <div className="wrap n-two">
          <div><h2>What you arrange</h2><ul className="s-ticks"><li>A room and a screen, or an online link</li><li>Internet and power for laptops</li><li>Permission from your college, if it needs one</li><li>Telling your students about it</li></ul></div>
          <div><h2>What we bring</h2><ul className="s-ticks"><li>The plan, the steps and the examples</li><li>People to teach and to help</li><li>Certificates, if it is a workshop</li><li>Word about it in our own community</li></ul></div>
        </div>
      </section>
      <section className="mist" id="enquiry">
        <div className="wrap split">
          <div>
            <h2>Plan it with us</h2>
            <ol className="x-steps s-gap"><li><h3>Tell us the basics</h3><p>What, when, where and for how many.</p></li><li><h3>We reply by email</h3><p>With questions, and the price if there is one.</p></li><li><h3>We fix the date together</h3><p>Then your event gets its own page here.</p></li></ol>
            <p className="s-gap x-muted">Not sure what fits? <Go className="x-inline" href="/services">Compare our services</Go></p>
          </div>
          <HostForm />
        </div>
      </section>
    </Page>
  );
}
