import Page from "@/components/Page";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { devLoginAllowed, getSiteUser, googleConfigured, safeNext } from "@/lib/user-auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const ERR: Record<string, string> = {
  state: "That sign-in link expired. Try again.",
  google: "Google didn't complete the sign-in. Try again.",
  email: "Your Google account needs a verified email.",
  banned: "This account can't post on Bellorzy. Email us if you think that's a mistake.",
};

export const dynamic = "force-dynamic";

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getSiteUser()) redirect(next);
  const q = `?next=${encodeURIComponent(next)}`;
  return (
    <Page>
    <section className="x-narrow">
      <div>
        <h1>Sign in</h1>
        <p className="lead">Sign in to add a project, write an article and see your orders. We only use your name, email and photo.</p>
        {sp.error && <p className="x-form-msg x-err" style={{ marginBottom: 20 }}>{ERR[sp.error] ?? "Something went wrong. Try again."}</p>}
        {googleConfigured() ? (
          <a className="x-g-btn" href={`/api/auth/google${q}`}>
            <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            Continue with Google
          </a>
        ) : (
          <div className="x-notice x-warn"><span>Google sign-in isn&rsquo;t set up on this server yet (missing <code>GOOGLE_CLIENT_ID</code> / <code>GOOGLE_CLIENT_SECRET</code>).</span></div>
        )}
        {devLoginAllowed() && (
          <form action="/api/auth/dev" method="get" className="x-form" style={{ marginTop: 28 }}>
            <input type="hidden" name="next" value={next} />
            <label className="x-fld"><span>Email</span><input name="email" type="email" defaultValue="tester@example.com" /></label>
            <label className="x-fld"><span>Name</span><input name="name" defaultValue="Test User" /></label>
            <div><button className="x-btn x-ghost x-sm">Dev sign-in</button></div>
          </form>
        )}
      </div>
    </section>
    </Page>
  );
}
