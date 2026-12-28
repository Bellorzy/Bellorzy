import { redirect } from "next/navigation";
import { getPendingTwoFa, getUser } from "@/lib/auth";
import { cancelTwoFa, login, verifyTwoFa } from "../actions";
import { Logo } from "../Logo";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  wrong: "Invalid email or password.",
  code: "That 6-digit code isn't valid. Try again.",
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

  return (
    <main className="adm-auth">
      <form action={login} className="adm-card">
        <Logo />
        <h1>Sign in</h1>
        <p className="adm-mute">For Bellorzy team members.</p>
        {error && <p className="adm-alert">{ERRORS[error] ?? "Couldn't sign you in."}</p>}
        <label>Email<input name="email" type="email" autoComplete="email" required autoFocus /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="adm-btn">Sign in</button>
        <p className="adm-mute adm-small">No account? Ask an admin to invite you.</p>
      </form>
    </main>
  );
}
