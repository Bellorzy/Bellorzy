"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Mode = "login" | "signup" | "forgot";

export default function AuthForm({ next }: { next: string }) {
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
      payload.password = String(fd.get("password") ?? "");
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

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 18 }}>
      <div className="x-pick" role="tablist" aria-label="Authentication mode">
        <button type="button" role="tab" className="x-chip" aria-pressed={mode === "login"} onClick={() => switchMode("login")}>
          Log in
        </button>
        <button type="button" role="tab" className="x-chip" aria-pressed={mode === "signup"} onClick={() => switchMode("signup")}>
          Create account
        </button>
        <button type="button" role="tab" className="x-chip" aria-pressed={mode === "forgot"} onClick={() => switchMode("forgot")}>
          Forgot password
        </button>
      </div>

      {error && <p className="x-form-msg x-err">{error}</p>}
      {notice && <p className="x-notice" style={{ marginTop: 0 }}>{notice}</p>}

      {mode === "signup" && (
        <label className="x-fld">
          <span>Full name</span>
          <input name="name" type="text" autoComplete="name" minLength={2} required />
        </label>
      )}

      <label className="x-fld">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>

      {mode !== "forgot" && (
        <label className="x-fld">
          <span>Password</span>
          <input
            name="password"
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            minLength={mode === "signup" ? 10 : 1}
            required
          />
          {mode === "signup" && <small className="x-hint">At least 10 characters, mixing letters and numbers.</small>}
        </label>
      )}

      <button className="x-btn" type="submit" disabled={busy}>
        {busy
          ? "Please wait…"
          : mode === "login"
            ? "Log in"
            : mode === "signup"
              ? "Create account"
              : "Send reset link"}
      </button>
    </form>
  );
}
