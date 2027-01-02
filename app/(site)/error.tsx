"use client";

import Page from "@/components/Page";
import { site } from "@/lib/site";

/** Something broke while making a page. The rest of the site still works. */
export default function Broken({ reset }: { error: Error; reset: () => void }) {
  return (
    <Page title="Something went wrong" lead={<>It’s on our side, not yours. Try again in a minute. If it keeps happening, write to {site.email}.</>} action={<div className="x-btn-row s-cta"><button type="button" className="x-btn" onClick={reset}>Try again</button><a className="x-btn x-ghost" href="/">Go to the homepage</a></div>}>
      {null}
    </Page>
  );
}
