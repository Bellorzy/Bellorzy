"use client";

import { EVENT_TYPES } from "@/lib/validation";
import { ApiForm, Field } from "./ApiForm";

export function HostForm() {
  return (
    <ApiForm endpoint="/api/events/request" submit="Send request" done={<><b>Request received.</b><p className="x-muted">Someone from the team will reply by email within three working days.</p></>}>
      <div className="x-row2">
        <Field name="organisation" label="College, club or company" required />
        <Field name="eventType" label="What kind of event" as="select" defaultValue="Workshop">
          {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
        </Field>
      </div>
      <div className="x-row2">
        <Field name="name" label="Your name" autoComplete="name" required />
        <Field name="email" label="Email" type="email" autoComplete="email" required />
      </div>
      <div className="x-row2">
        <Field name="phone" label="Phone" optional type="tel" autoComplete="tel" />
        <Field name="preferredDate" label="Preferred date" optional placeholder="e.g. mid-January" />
      </div>
      <Field name="audience" label="Expected audience" optional placeholder="e.g. 80 second-year students" />
      <Field name="details" label="Tell us about it" as="textarea" placeholder="Topic, format, venue, what you'd like us to bring…" required />
    </ApiForm>
  );
}
