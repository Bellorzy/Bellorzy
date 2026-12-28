"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Page from "@/components/Page";

function ResetForm() {
  const sp = useSearchParams();
  const isNew = sp.get("new") === "1";
  const token = sp.get("token") ?? "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") ?? "");
    const confirm = String(fd.get("confirm") ?? "");
    if (password !== confirm) {
      setError("The passwords don't match.");
      setBusy(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok || !data.ok) setError(data.error ?? "Could not save the password.");
      else setDone(data.message ?? "Password updated. You can now log in.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <div className="x-form">
        <p className="x-form-msg x-err">This link is incomplete. Request a new one from the login page.</p>
        <Link className="x-btn" href="/login">Back to login</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="x-form">
        <p className="x-notice" style={{ marginTop: 0 }}>{done}</p>
        <Link className="x-btn" href="/login">Go to login</Link>
      </div>
    );
  }

  return (
    <>
    <h1>{isNew ? "Choose your password" : "Reset password"}</h1>
    <p className="lead">{isNew ? "One last step and your Bellorzy account is ready." : "Choose a new password for your Bellorzy account."}</p>
    <form onSubmit={onSubmit} className="x-form">
      {error && <p className="x-form-msg x-err">{error}</p>}
      <label className="x-fld">
        <span>New password</span>
        <input name="password" type="password" autoComplete="new-password" minLength={10} required />
        <small className="x-hint">At least 10 characters, mixing letters and numbers.</small>
      </label>
      <label className="x-fld">
        <span>Confirm new password</span>
        <input name="confirm" type="password" autoComplete="new-password" minLength={10} required />
      </label>
      <button className="x-btn" type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save password"}
      </button>
    </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Page>
      <section className="x-narrow">
        <div>
          <Suspense fallback={<p className="x-hint">Loading…</p>}>
            <ResetForm />
          </Suspense>
        </div>
      </section>
    </Page>
  );
}
