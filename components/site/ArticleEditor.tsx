"use client";

import { useState } from "react";
import { ApiForm, Field } from "./ApiForm";
import { Markdown } from "./Markdown";

const STARTER = `## Why I wrote this

Start with the problem you ran into…

## What I did

- Step one
- Step two

\`\`\`js
console.log("code blocks work too");
\`\`\`

## What I'd tell you

> One sentence you'd want a reader to remember.
`;

export function ArticleEditor() {
  const [body, setBody] = useState(STARTER);
  const [tab, setTab] = useState<"write" | "preview">("write");
  return (
    <ApiForm endpoint="/api/submit/article" submit="Submit for review" done={<><b>Sent to the team.</b><p className="x-muted">We&rsquo;ll review it and publish it, or reply with notes. Track it on <a className="x-link" href="/account">your account</a>.</p></>}>
      <Field name="title" label="Title" required maxLength={120} />
      <Field name="subtitle" label="Subtitle" optional maxLength={200} />
      <div className="x-row2">
        <Field name="coverUrl" label="Cover image link" optional type="url" placeholder="https://…" />
        <Field name="tags" label="Tags" optional placeholder="git, beginners" hint="Up to five, comma-separated." />
      </div>
      <div className="x-filters" role="tablist">
        <button type="button" className="x-chip" aria-pressed={tab === "write"} onClick={() => setTab("write")}>Write</button>
        <button type="button" className="x-chip" aria-pressed={tab === "preview"} onClick={() => setTab("preview")}>Preview</button>
        <span className="x-muted" style={{ fontSize: 13, alignSelf: "center", marginLeft: 8 }}>Markdown · {body.trim().split(/\s+/).filter(Boolean).length} words</span>
      </div>
      <div className="x-editor" style={{ gridTemplateColumns: "1fr" }}>
        <div hidden={tab !== "write"}>
          <Field name="body" label="Article" as="textarea" value={body} onChange={(e) => setBody((e.target as HTMLTextAreaElement).value)} required />
        </div>
        {tab === "preview" && <div className="x-preview" data-lenis-prevent><div className="x-prose"><Markdown>{body}</Markdown></div></div>}
      </div>
    </ApiForm>
  );
}
