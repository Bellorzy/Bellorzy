import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import { HostForm } from "@/components/site/HostForm";
import { crumbs, seo } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = seo("/services/enquiry", "Request a quotation", "Tell Bellorzy what you need: a workshop, a partnership, a speaker, mentors or judges. We reply by email.");

/** The one place for every enquiry. ?type=workshop opens it with that choice made. */
export default function EnquiryPage() {
  return (
    <Page quiet title="Request a quotation" lead="Tell us what you need. Two minutes is enough, and asking costs nothing.">
      <JsonLd data={{ "@graph": [crumbs(["Services", "/services"], ["Request a quotation", "/services/enquiry"])] }} />
      <section id="enquiry">
        <div className="wrap split">
          <div>
            <h2>What helps us answer well</h2>
            <ul className="s-ticks"><li>The date, even a rough one</li><li>How many people, and what they already know</li><li>Online, or the city and the venue</li><li>Your budget, if you have one</li></ul>
            <h2 className="n-gap">What happens next</h2>
            <ol className="x-steps s-gap"><li><h3>We reply by email</h3><p>With questions, or a first plan.</p></li><li><h3>We agree the details</h3><p>Who does what, and the price if there is one.</p></li><li><h3>Then we start</h3><p>Nothing starts, and nothing is charged, before you say yes.</p></li></ol>
            <p className="s-gap x-muted">Or write to <a className="x-inline" href={`mailto:${site.email}`}>{site.email}</a>. Not sure what you need? <Go className="x-inline" href="/services">Compare our services</Go></p>
          </div>
          <HostForm />
        </div>
      </section>
    </Page>
  );
}
