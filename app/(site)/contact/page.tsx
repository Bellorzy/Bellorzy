import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Rows from "@/components/Rows";
import { crumbs, seo } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = seo("/contact", "Contact", "How to reach Bellorzy: workshops and partnerships, the community, the team, bug reports and your data.");

export default function ContactPage() {
  return (
    <Page quiet title="Contact us" lead={<>Pick what it is about, and it reaches the right person. Or write to <a className="x-inline" href={`mailto:${site.email}`}>{site.email}</a>.</>}>
      <JsonLd data={{ "@graph": [crumbs(["Company", "/about"], ["Contact", "/contact"]), { "@type": "ContactPage", url: `${site.url}/contact`, about: { "@id": `${site.url}/#org` } }] }} />
      <section>
        <div className="wrap">
          <h2>For colleges, organisers and companies</h2>
          <Rows items={[
            { title: "A workshop", text: "For your students, on campus or online.", href: "/services/enquiry?type=workshop", go: "Plan a workshop" },
            { title: "A partnership", text: "For your hackathon, fest or community.", href: "/services/enquiry?type=community-partnership", go: "Discuss a partnership" },
            { title: "A speaker, judge or mentor", text: "For your stage or your teams.", href: "/services/enquiry?type=speaker-session", go: "Invite someone from our team" },
            { title: "Press, or something else", text: "Questions, interviews and ideas that fit nowhere else.", href: "/services/enquiry?type=general", go: "Send us a message" },
          ]} />
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>For students and builders</h2>
          <Rows items={[
            { title: "Joining", text: "The community is open. The team has a form.", href: "/community/join", go: "Join Bellorzy" },
            { title: "A bug in CodeOrbit", text: "Tell us what you did and what happened. Everyone can see the report, so leave out private details.", href: "https://github.com/Bellorzy/CodeOrbit/issues/new/choose", go: "Report it on GitHub" },
            { title: "A quick question", text: "The owl answers at once, in English, Hindi or Hinglish.", href: "/about#ask-the-owl", go: "Ask the Owl" },
            { title: "Your data, or someone’s behaviour", text: "To see or delete what we keep about you, or to report a problem at an event or in a group.", href: `mailto:${site.email}`, go: "Write to us privately" },
          ]} />
        </div>
      </section>
      <section><div className="wrap is-slim"><p className="x-muted">We are students, so replies can take a few days, and longer around exams.</p></div></section>
    </Page>
  );
}
