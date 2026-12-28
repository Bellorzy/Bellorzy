import { randomUUID } from "node:crypto";
import { portalEmailReady } from "@/lib/email";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getPendingTwoFa, getUser } from "@/lib/auth";
import { googleConfigured } from "@/lib/user-auth";
import { cancelTwoFa, login, requestCode, verifyCode, verifyTwoFa } from "../actions";
import { Gate } from "../Gate";
import { CodeForm, EmailForm, Submit } from "./Fields";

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
  const attempt = randomUUID(); // a new key empties the code box after each try
  const pending = step === "2fa" ? await getPendingTwoFa() : null;

  if (pending) {
    return (
      <Gate tone="day" lit={1}>
        <h1>One more check</h1>
        <p className="gate-lead">Enter the 6-digit code from your authenticator app.</p>
        {error && <p className="gate-error" role="alert">{ERRORS[error] ?? "Couldn't verify that code."}</p>}
        <CodeForm key={attempt} action={verifyTwoFa} label="Authenticator code" button="Sign in" />
        <form action={cancelTwoFa} className="gate-more"><button className="gate-link">Use a different account</button></form>
      </Gate>
    );
  }

  const typed = step === "code" || error === "unknown" ? (await cookies()).get("bz_portal_email")?.value : undefined;
  const local = process.env.NODE_ENV !== "production" && !portalEmailReady();

  if (typed && step === "code") {
    return (
      <Gate tone="day" lit={1}>
        <h1>Check your email</h1>
        <p className="gate-lead">We&apos;re sending a 6-digit code to <b>{typed}</b>. It expires in 10 minutes. Check your spam folder too.</p>
        {local && <p className="gate-note">Email isn&apos;t connected on this computer. The code is in the terminal running the site.</p>}
        {error && <p className="gate-error" role="alert">{ERRORS[error] ?? "Couldn't verify that code."}</p>}
        <CodeForm key={attempt} action={verifyCode} label="6-digit code" button="Sign in" />
        <div className="gate-more">
          <form action={requestCode}>
            <input type="hidden" name="email" value={typed} />
            <Submit className="gate-link" busy="Sending…">Send a new code</Submit>
          </form>
          <a className="gate-link" href="/portal/login">Use a different email</a>
        </div>
      </Gate>
    );
  }

  return (
    <Gate tone="night" mood={error === "unknown" || error === "wrong" ? "angry" : error ? "no" : undefined}>
      <h1>Team Portal</h1>
      <p className="gate-lead">Only Bellorzy team members can sign in. Not on the list? Ask an admin to add your email.</p>
      {error && <p className="gate-error" id="gate-error" role="alert">{ERRORS[error] ?? "Couldn't sign you in."}</p>}
      <EmailForm key={attempt} wrong={typed} />
      <div className="gate-more">
        {googleConfigured() && <a className="gate-link" href="/api/auth/google?for=portal">Continue with Google</a>}
        <details className="gate-pw" open={error === "wrong"}>
          <summary className="gate-link">Use a password instead</summary>
          <form action={login} className="gate-fields">
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <Submit busy="Checking…">Sign in</Submit>
          </form>
        </details>
      </div>
    </Gate>
  );
}
