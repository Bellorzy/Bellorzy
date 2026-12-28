"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Mode = "login" | "signup" | "forgot";

const DO: Record<Mode, string> = { login: "Log in", signup: "Create account", forgot: "Send reset link" };
const SWITCH: Record<Mode, string> = { login: "Log in", signup: "Create an account", forgot: "Forgot your password?" };

export default function EmailForm({ next }: { next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function switchMode(m: Mode) {
    setMode(m);
    setError(null);
    setNotice(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, string> = {
      email: String(fd.get("email") ?? ""),
    };
    let endpoint = "/api/auth/login";
    if (mode === "login") {
      payload.password = String(fd.get("password") ?? "");
      payload.next = next;
    } else if (mode === "signup") {
      endpoint = "/api/auth/signup";
      payload.name = String(fd.get("name") ?? "");
    } else {
      endpoint = "/api/auth/forgot-password";
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string; redirectTo?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
      } else if (mode === "login" && data.redirectTo) {
        router.push(data.redirectTo);
        router.refresh();
      } else {
        setNotice(data.message ?? "Done! Check your email.");
        (e.target as HTMLFormElement).reset();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const other = (["login", "signup", "forgot"] as const).filter((m) => m !== mode);
  return (
    <form onSubmit={onSubmit} className="gate-fields">
      {error && <p className="gate-error" role="alert">{error}</p>}
      {notice && <p className="gate-note" role="status">{notice}</p>}
      {mode === "signup" && <label>Full name<input name="name" type="text" autoComplete="name" minLength={2} required /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      {mode === "login" && <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>}
      {mode === "signup" && <p>We&rsquo;ll email you a link to choose your password.</p>}
      <button className="gate-button" type="submit" disabled={busy}>{busy ? "Please wait…" : DO[mode]}</button>
      <div className="gate-more">{other.map((m) => <button key={m} type="button" className="gate-link" onClick={() => switchMode(m)}>{SWITCH[m]}</button>)}</div>
    </form>
  );
}
