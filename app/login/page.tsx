import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Gate } from "@/app/portal/Gate";
import { GoogleMark } from "@/components/GoogleMark";
import { visitorEmailReady } from "@/lib/email";
import { devLoginAllowed, getSiteUser, googleConfigured, safeNext } from "@/lib/user-auth";
import EmailForm from "./EmailForm";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

const ERR: Record<string, string> = {
  state: "That sign-in link expired. Try again.",
  google: "Google didn't complete the sign-in. Try again.",
  email: "Your Google account needs a verified email.",
  banned: "This account can't post on Bellorzy. Email us if you think that's a mistake.",
  "not-configured": "Logging in isn't open yet. Check back soon.",
};

export const dynamic = "force-dynamic";

/** Visitors log in by day. The team's own sign-in, /portal/login, is the same place at night. */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next: to, error } = await searchParams;
  const next = safeNext(to);
  if (await getSiteUser()) redirect(next);
  const google = googleConfigured();
  const email = visitorEmailReady();

  return (
    <Gate tone="day" lit={1} mood={error ? "no" : undefined}>
      <h1>Log in</h1>
      <p className="gate-lead">Share a project or write an article. New here? This makes your account too.</p>
      {error && <p className="gate-error" role="alert">{ERR[error] ?? "Something went wrong. Try again."}</p>}
      {google && <a className="gate-google is-main" href={`/api/auth/google?next=${encodeURIComponent(next)}`}><GoogleMark />Continue with Google</a>}
      {/* Creating an account by email needs us to email a link, so this waits until that works. */}
      {email && (google
        ? <details className="gate-email"><summary className="gate-link">Use your email instead</summary><EmailForm next={next} /></details>
        : <EmailForm next={next} />)}
      {!google && !email && !error && <p className="gate-note">{ERR["not-configured"]}</p>}
      {devLoginAllowed() && (
        <form action="/api/auth/dev" method="get" className="gate-fields">
          <input type="hidden" name="next" value={next} />
          <label>Test email<input name="email" type="email" defaultValue="tester@example.com" required /></label>
          <label>Test name<input name="name" defaultValue="Test User" required /></label>
          <button className="gate-button">Dev sign-in</button>
        </form>
      )}
      <p className="gate-foot">On the Bellorzy team? <Link className="gate-link" href="/portal/login">Go to the Team Portal</Link></p>
    </Gate>
  );
}
