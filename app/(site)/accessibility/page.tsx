import { seo } from "@/lib/seo";
import Page from "@/components/Page";
import { Markdown } from "@/components/site/Markdown";
import { site } from "@/lib/site";

export const metadata = seo("/accessibility", "Accessibility", "We want everyone to be able to use this site.");

const TEXT = `Last updated: 2 January 2027.

## What we do

- Pages are built to work with a keyboard, and the item you are on has a visible outline.
- The first Tab on a page shows a link that skips the menu. Menus open with the keyboard and close with Escape.
- If a form has a mistake, we take you to it and say what to change.
- Moving parts can be paused. If your device is set to reduce motion, animations are turned off.
- Pictures that carry meaning have text descriptions. Drawings that are only decoration are hidden from screen readers.
- Text can be enlarged, and pages fit small screens without sideways scrolling.

## What still needs work

We test the site ourselves. It has not been checked by an outside expert, and we have not tested it with every screen reader. Articles and projects written by members may have pictures without descriptions.

## Tell us about a problem

If something does not work for you, email [${site.email}](mailto:${site.email}). Tell us the page and what happened, and we will try to fix it or give you what you need another way.
`;

export default function AccessibilityPage() {
  return (
    <Page title="Accessibility" lead="We want everyone to be able to use this site.">
      <section><div className="x-legal"><div className="x-prose"><Markdown>{TEXT}</Markdown></div></div></section>
    </Page>
  );
}
