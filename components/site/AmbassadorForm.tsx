"use client";

import { ApiForm, Field } from "./ApiForm";

export function AmbassadorForm() {
  return (
    <ApiForm endpoint="/api/ambassador" submit="Apply to be an ambassador" done={<><b>Application received.</b><p className="x-muted">If you&rsquo;re shortlisted, we&rsquo;ll email you to set up a short call.</p></>}>
      <div className="x-row2">
        <Field name="name" label="Full name" autoComplete="name" required />
        <Field name="email" label="Email" type="email" autoComplete="email" required />
      </div>
      <div className="x-row2">
        <Field name="phone" label="Phone (WhatsApp)" type="tel" autoComplete="tel" required />
        <Field name="college" label="College" required />
      </div>
      <div className="x-row2">
        <Field name="city" label="City" optional />
        <Field name="year" label="Year & branch" optional placeholder="e.g. 2nd year, CSE" />
      </div>
      <Field name="why" label="Why do you want to do this?" as="textarea" required hint="What would you run on your campus? Any clubs or events you've organised before?" />
      <Field name="links" label="LinkedIn / GitHub / Instagram" optional placeholder="Links, comma-separated" />
      <p className="x-hint">We use this only to decide on your application and to contact you. <a className="x-inline" href="/privacy">Privacy</a></p>
    </ApiForm>
  );
}
