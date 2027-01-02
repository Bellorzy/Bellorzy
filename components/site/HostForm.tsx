"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ENQUIRIES, KINDS, kindOf, type EnquiryKind } from "@/lib/enquiry";
import { ApiForm, Field } from "./ApiForm";

/**
 * The one form for colleges, organisers and companies. `kind` is what it starts with, and ?type=workshop in the address wins over it.
 * Questions that don't fit what someone picked are left out.
 */
function Fields({ start }: { start?: EnquiryKind }) {
  const [kind, setKind] = useState<EnquiryKind | "">(start ?? "");
  const k = kind ? ENQUIRIES[kind] : null;
  return (
    <ApiForm endpoint="/api/events/request" submit="Send" done={<><b>We have your request.</b><p className="x-muted">Someone from the team will reply by email.</p></>}>
      <Field name="kind" label="What do you need?" as="select" value={kind} onChange={(e) => setKind(kindOf((e.target as unknown as HTMLSelectElement).value) ?? "")} required>
        <option value="" disabled>Choose one</option>
        {KINDS.map((id) => <option key={id} value={id}>{ENQUIRIES[id].label}</option>)}
      </Field>
      <Field name="organisation" label="College, club or company" autoComplete="organization" required />
      <div className="x-row2">
        <Field name="name" label="Your name" autoComplete="name" required />
        <Field name="email" label="Email" type="email" autoComplete="email" required />
      </div>
      {k?.event && (
        <>
          <div className="x-row2">
            <Field name="preferredDate" label="When" optional placeholder="For example, mid-January" />
            <Field name="audience" label="How many people" optional placeholder="For example, 80 students" />
          </div>
          <Field name="place" label="Where" optional placeholder="Online, or your college and city" />
        </>
      )}
      <Field name="details" label="Tell us about it" as="textarea" hint={k?.details} required />
      <div className="x-row2">
        <Field name="phone" label="Phone" optional type="tel" autoComplete="tel" />
        <Field name="links" label="Useful links" optional placeholder="https://" />
      </div>
      <p className="x-hint">We use this only to reply to you. <a className="x-inline" href="/privacy">Privacy</a></p>
    </ApiForm>
  );
}
function FromAddress({ kind }: { kind?: EnquiryKind }) {
  const start = kindOf(useSearchParams().get("type")) ?? kind;
  return <Fields key={start ?? "any"} start={start} />;
}
export function HostForm({ kind }: { kind?: EnquiryKind }) {
  return <Suspense fallback={<Fields start={kind} />}><FromAddress kind={kind} /></Suspense>;
}
