"use client";

import { ApiForm, Field } from "./ApiForm";

export function ProjectForm() {
  return (
    <ApiForm endpoint="/api/submit/project" submit="Submit for review" done={<><b>Submitted.</b><p className="x-muted">The team will review it. You can track it on <a className="x-link" href="/account">your account</a>.</p></>}>
      <Field name="title" label="Project name" required maxLength={80} />
      <Field name="tagline" label="One line on what it does" required maxLength={140} placeholder="e.g. Finds free classrooms on campus in real time" />
      <Field name="description" label="Description" as="textarea" required placeholder={"The problem:\nWho it is for:\nWhat it does:\nWhat I used:\nWho did what (if you built it together):\nWhat I learned:"} hint="Built it in a pair? Say what each person did, so both of you get the credit. Ask your partner before you name them. Markdown works." />
      <div className="x-row2">
        <Field name="repoUrl" label="Code repository" optional type="url" placeholder="https://github.com/…" />
        <Field name="url" label="Live link" optional type="url" placeholder="https://…" />
      </div>
      <Field name="tags" label="Tags" optional placeholder="react, ai, hackathon" hint="Up to five, separated by commas." />
    </ApiForm>
  );
}
