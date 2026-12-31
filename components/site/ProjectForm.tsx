"use client";

import { ApiForm, Field } from "./ApiForm";

export function ProjectForm() {
  return (
    <ApiForm endpoint="/api/submit/project" submit="Submit for review" done={<><b>Submitted.</b><p className="x-muted">The team will review it, usually within two days. You can track it on <a className="x-link" href="/account">your account</a>.</p></>}>
      <Field name="title" label="Project name" required maxLength={80} />
      <Field name="tagline" label="One line on what it does" required maxLength={140} placeholder="e.g. Finds free classrooms on campus in real time" />
      <Field name="description" label="Description" as="textarea" required hint="What problem it solves, how it works, what you used. Markdown works." />
      <div className="x-row2">
        <Field name="repoUrl" label="Code repository" optional type="url" placeholder="https://github.com/…" />
        <Field name="url" label="Live link" optional type="url" placeholder="https://…" />
      </div>
      <Field name="tags" label="Tags" optional placeholder="react, ai, hackathon" hint="Up to five, separated by commas." />
    </ApiForm>
  );
}
