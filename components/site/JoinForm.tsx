"use client";

import { ROLES } from "@/lib/validation";
import { ApiForm, Chips, Field } from "./ApiForm";

export function JoinForm() {
  return (
    <ApiForm endpoint="/api/join" arrays={["roles"]} submit="Apply" done={<><b>Application in.</b><p className="x-muted">We read every one and reply by email within a week.</p></>}>
      <div className="x-row2">
        <Field name="name" label="Name" autoComplete="name" required />
        <Field name="email" label="Email" type="email" autoComplete="email" required />
      </div>
      <Field name="college" label="College" optional />
      <Chips name="roles" label="Where you'd like to help" options={ROLES} />
      <Field name="message" label="Anything we should know" optional as="textarea" placeholder="What you've built, what you want to learn…" />
    </ApiForm>
  );
}
