import Go from "@/components/Go";
import JsonLd from "@/components/JsonLd";
import Page from "@/components/Page";
import Rows from "@/components/Rows";
import { crumbs, seo } from "@/lib/seo";

export const metadata = seo("/community/opportunities", "Member opportunities", "What you can do with Bellorzy right now: build, write, organise and get feedback. All of it is open to students from any college.");

export default function OpportunitiesPage() {
  return (
    <Page quiet title="Member opportunities" lead="Everything here is open now, to students from any college. None of it is paid, and we say so up front.">
      <JsonLd data={{ "@graph": [crumbs(["Community", "/community"], ["Member opportunities", "/community/opportunities"])] }} />
      <section>
        <div className="wrap">
          <h2>Make something</h2>
          <Rows items={[
            { title: "Contribute to CodeOrbit", text: "Fix a small issue in an app people use. You learn Git on real code.", note: "A few hours", href: "/labs/open-source", go: "Make your first contribution" },
            { title: "Build in pairs", text: "Finish one small project with a partner, and both show it.", note: "A week or two", href: "/labs/build-in-pairs", go: "See how it works" },
            { title: "Show your project", text: "Put something you already made on our site, with your name on it.", note: "Ten minutes", href: "/projects/new", go: "Submit a project" },
          ]} />
        </div>
      </section>
      <section className="mist">
        <div className="wrap">
          <h2>Share what you know</h2>
          <Rows items={[
            { title: "Write an article", text: "Explain something you finally understood. An editor helps you publish it.", note: "An evening", href: "/articles/guidelines", go: "Read the editorial guidelines" },
            { title: "Get honest feedback", text: "Did your team lose? Send the project, and we will say what to improve.", note: "One message", href: "/services/mentors", go: "See how feedback works" },
          ]} />
        </div>
      </section>
      <section>
        <div className="wrap">
          <h2>Take charge of something</h2>
          <Rows items={[
            { title: "Campus ambassador", text: "Start Bellorzy at your own college, with our help.", note: "Two to four hours a week", href: "/ambassador", go: "Become a campus ambassador" },
            { title: "The team", text: "Technology, design, media, events or strategy.", note: "You apply", href: "/team/join", go: "Join the team" },
          ]} />
          <p className="s-gap x-muted">New here? <Go className="x-inline" href="/community/join">Join the community</Go> first. It takes a minute.</p>
        </div>
      </section>
    </Page>
  );
}
