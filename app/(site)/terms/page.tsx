import type { Metadata } from "next";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms", description: "The rules for using this website and joining our events." };

const TEXT = `Last updated: 1 January 2027.

By using this website you agree to these terms. If you do not agree, please do not use it.

## Your account

Use your own Google account and keep it safe. We can suspend an account that breaks these terms or our [guidelines](/guidelines).

## What you publish

You keep the rights to your articles and projects. By sending them in, you let us show them on Bellorzy and share them on our social pages with your name. Only send work that is yours, or that you have permission to use. We can edit for clarity, decline a post or take it down.

## Events

Some events have their own rules, fees and sign-up pages. Those apply as well. When we are a community partner, the organiser runs the event and is responsible for it.

## Open-source projects

Our code projects have their own licences. Those licences decide how you may use the code.

## Our name and logo

The Bellorzy name, owl and designs belong to Bellorzy. Please ask before you use them.

## What we cannot promise

We are students, and we do this carefully, but the site and its content come as they are. We cannot promise that everything is always correct or online. Links to other sites are for convenience, and we do not control them.

## Changes and law

We may update these terms, and will change the date at the top when we do. Indian law applies.

Questions: [${site.email}](mailto:${site.email}).
`;

export default function TermsPage() {
  return (
    <Page title="Terms" lead="The rules for using this website and joining our events.">
      <section><div className="x-legal"><div className="x-prose"><Markdown>{TEXT}</Markdown></div></div></section>
    </Page>
  );
}
