import { GoogleMark } from "@/components/GoogleMark";
import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Page from "@/components/Page";
import AuthForm from "@/components/site/AuthForm";
import { devLoginAllowed, getSiteUser, googleConfigured, safeNext } from "@/lib/user-auth";

export const metadata: Metadata = { title: "Login", robots: { index: false } };

const ERR: Record<string, string> = {
  state: "That sign-in link expired. Try again.",
  google: "Google didn't complete the sign-in. Try again.",
  email: "Your Google account needs a verified email.",
  banned: "This account can't post on Bellorzy. Email us if you think that's a mistake.",
  "not-configured": "Google sign-in isn't configured on this server yet.",
};

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getSiteUser()) redirect(next);
  const q = `?next=${encodeURIComponent(next)}`;

  return (
    <Page>
      <section className="x-narrow">
        <div>
          <h1>Log in</h1>
          <p className="lead">Log in to submit a project, write an article, and track your orders.</p>
          {sp.error && <p className="x-form-msg x-err" style={{ marginBottom: 20 }}>{ERR[sp.error] ?? "Something went wrong. Try again."}</p>}

          <div className="x-form">
            <AuthForm next={next} />

            <hr className="x-rule" />

            {googleConfigured() ? (
              <a className="x-g-btn" href={`/api/auth/google${q}`} style={{ justifyContent: "center" }}>
                <GoogleMark />
                Continue with Google
              </a>
            ) : (
              <div className="x-notice x-warn">
                <span>Google sign-in isn&rsquo;t set up on this server yet (missing <code>GOOGLE_CLIENT_ID</code> / <code>GOOGLE_CLIENT_SECRET</code>).</span>
              </div>
            )}

            {devLoginAllowed() && (
              <form action="/api/auth/dev" method="get" style={{ display: "grid", gap: 18 }}>
                <hr className="x-rule" />
                <input type="hidden" name="next" value={next} />
                <label className="x-fld">
                  <span>Email</span>
                  <input name="email" type="email" defaultValue="tester@example.com" required />
                </label>
                <label className="x-fld">
                  <span>Name</span>
                  <input name="name" defaultValue="Test User" required />
                </label>
                <div>
                  <button className="x-btn x-ghost x-sm">Dev sign-in</button>
                </div>
              </form>
            )}

            <hr className="x-rule" />
            <p className="x-hint">
              Bellorzy team member? <Link className="x-link" href="/portal/login">Go to the team portal login</Link>
            </p>
          </div>
        </div>
      </section>
    </Page>
  );
}
