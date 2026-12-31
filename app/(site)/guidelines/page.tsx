import type { Metadata } from "next";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Community guidelines", description: "How we treat each other at events, online and in our projects." };

const TEXT = `Last updated: 1 January 2027.

These apply to our workshops, WhatsApp community, articles, projects and code.

## Be kind

Everyone starts somewhere. Answer beginner questions patiently, and criticise the work, never the person. Harassment, hate, threats and unwanted attention are not allowed.

## Be honest

- Share your own work, and credit people whose code, words or pictures you use.
- Say which parts were made with AI if someone would want to know.
- Name everyone who worked on a project, and what they did.
- Do not claim results you cannot show.

## Respect people's privacy

Do not share someone's photo, number or messages without asking them.

## No spam

Do not advertise, mass-message members or post the same link again and again. Hackathons and opportunities that help students are welcome.

## If something goes wrong

Tell a team member, or email [${site.email}](mailto:${site.email}). We will keep your report as private as we can. Depending on what happened, we may talk to the person, remove a post, or remove someone from the community.
`;

export default function GuidelinesPage() {
  return (
    <Page title="Guidelines" lead="How we treat each other at events, online and in our projects.">
      <section><div className="x-legal"><div className="x-prose"><Markdown>{TEXT}</Markdown></div></div></section>
    </Page>
  );
}
