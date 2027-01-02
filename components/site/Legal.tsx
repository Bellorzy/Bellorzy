import Page from "@/components/Page";
import { Markdown } from "./Markdown";

/** Privacy, Cookies, Terms and Accessibility share one look: a light blue title band, a date, then numbered sections. */
export default function Legal({ title, updated, text }: { title: string; updated: string; text: string }) {
  let n = 0;
  const numbered = text.replace(/^## /gm, () => `## ${++n}. `);
  return (
    <Page quiet tint title={title}>
      <section><div className="x-legal"><div className="x-prose"><Markdown>{`**Last updated: ${updated}**\n\n${numbered}`}</Markdown></div></div></section>
    </Page>
  );
}
