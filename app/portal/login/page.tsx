import { portalEmailReady } from "@/lib/email";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getPendingTwoFa, getUser } from "@/lib/auth";
import { googleConfigured } from "@/lib/user-auth";
import { cancelTwoFa, login, requestCode, verifyCode, verifyTwoFa } from "../actions";
import { Logo } from "../Logo";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  wrong: "Invalid email or password.",
  code: "That code is wrong or has expired. After five wrong tries, ask for a new one.",
  email: "Enter a valid email address.",
  unknown: "This email isn't linked to the Bellorzy team. Try again with the email your team has for you.",
  expired: "That code has expired. Get a new one.",
  state: "That sign-in link expired. Try again.",
  google: "Google sign-in didn't work. Try again, or use an email code.",
  notteam: "That Google account isn't on the team list. Ask an admin to add its email.",
  slow: "Too many attempts. Wait 15 minutes and try again.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; step?: string }> }) {
  if (await getUser()) redirect("/portal");
  const { error, step } = await searchParams;
  const pending = step === "2fa" ? await getPendingTwoFa() : null;

  if (pending) {
    return (
      <main className="adm-auth">
        <div className="adm-card">
          <Logo />
          <h1>Two-factor check</h1>
          <p className="adm-mute">Enter the 6-digit code from your authenticator app.</p>
          {error && <p className="adm-alert">{ERRORS[error] ?? "Couldn't verify that code."}</p>}
          <form action={verifyTwoFa} style={{ display: "grid", gap: 14 }}>
            <label>
              Authenticator code
              <input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required autoFocus placeholder="123456" />
            </label>
            <button className="adm-btn">Verify &amp; sign in</button>
          </form>
          <form action={cancelTwoFa} style={{ marginTop: 10 }}>
            <button className="adm-link" type="submit">Use a different account</button>
          </form>
        </div>
      </main>
    );
  }

  const email = step === "code" ? (await cookies()).get("bz_portal_email")?.value : undefined;
  const local = process.env.NODE_ENV !== "production" && !portalEmailReady();

  if (email) {
    return (
      <main className="adm-auth">
        <div className="adm-card">
          <Logo />
          <h1>Enter your code</h1>
          <p className="adm-mute">We&apos;re sending a 6-digit code to <b>{email}</b>. It expires in 10 minutes. Check your spam folder too.</p>
          {local && <p className="adm-ok">Email isn&apos;t connected on this computer. The code is in the terminal running the site.</p>}
          {error && <p className="adm-alert">{ERRORS[error] ?? "Couldn't verify that code."}</p>}
          <form action={verifyCode} className="adm-code">
            <label>
              6-digit code
              <input name="code" inputMode="numeric" pattern="[0-9 ]{6,7}" maxLength={7} autoComplete="one-time-code" required autoFocus />
            </label>
            <button className="adm-btn">Sign in</button>
          </form>
          <form action={requestCode}>
            <input type="hidden" name="email" value={email} />
            <button className="adm-link">Send a new code</button>
          </form>
          <a className="adm-link" href="/portal/login">Use a different email</a>
        </div>
      </main>
    );
  }

  return (
    <main className="adm-auth">
      <div className="adm-card">
        <Logo />
        <h1>Team Portal</h1>
        <p className="adm-mute">Only Bellorzy team members can sign in.</p>
        {error && <p className="adm-alert">{ERRORS[error] ?? "Couldn't sign you in."}</p>}
        {googleConfigured() && (
          <>
            <a className="adm-btn ghost" href="/api/auth/google?for=portal">Continue with Google</a>
            <p className="adm-or">or</p>
          </>
        )}
        <form action={requestCode} className="adm-code">
          <label>Your email address<input name="email" type="email" autoComplete="email" required autoFocus /></label>
          <button className="adm-btn">Get code</button>
        </form>
        <details className="adm-pw" open={error === "wrong"}>
          <summary>Use a password instead</summary>
          <form action={login} style={{ display: "grid", gap: 14, marginTop: 14 }}>
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <button className="adm-btn ghost">Sign in</button>
          </form>
        </details>
        <p className="adm-mute adm-small">Not on the list? Ask an admin to add your email.</p>
      </div>
    </main>
  );
}
