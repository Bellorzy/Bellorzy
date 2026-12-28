import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { buildOtpAuthUri } from "@/lib/totp";
import { changePassword, disableTotp, enableTotp, startTotpSetup } from "../../actions";

const ERRORS: Record<string, string> = {
  match: "The new passwords don't match.",
  current: "Your current password is wrong.",
  totp: "That 6-digit authenticator code didn't match. Try again.",
};

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string; setup2fa?: string; ok2fa?: string }>;
}) {
  const me = await requireUser();
  const { error, ok, setup2fa, ok2fa } = await searchParams;
  const db = await getDb();
  const [row] = await db
    .select({ totpSecret: schema.adminUsers.totpSecret, totpEnabled: schema.adminUsers.totpEnabled })
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.id, me.id))
    .limit(1);

  const pendingSecret = !row?.totpEnabled && setup2fa && row?.totpSecret ? row.totpSecret : null;
  const otpUri = pendingSecret ? buildOtpAuthUri(me.email, pendingSecret) : null;

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Account</h1>
          <p className="adm-mute">
            {me.name} · {me.email} · {me.role}
          </p>
        </div>
      </header>

      <div style={{ display: "grid", gap: 24, maxWidth: 560 }}>
        <form action={changePassword} className="adm-panel adm-narrow">
          <h2>Change password</h2>
          {ok && <p className="adm-ok">Password changed. All other sessions were signed out.</p>}
          {error && !setup2fa && <p className="adm-alert">{ERRORS[error] ?? error}</p>}
          <label>
            Current password
            <input name="current" type="password" autoComplete="current-password" required />
          </label>
          <label>
            New password
            <input name="password" type="password" autoComplete="new-password" minLength={10} required />
          </label>
          <label>
            Repeat new password
            <input name="confirm" type="password" autoComplete="new-password" minLength={10} required />
          </label>
          <button className="adm-btn">Update password</button>
        </form>

        <section className="adm-panel adm-narrow">
          <h2>Two-factor authentication (TOTP)</h2>
          {ok2fa === "1" && <p className="adm-ok">2FA is now enabled for your account.</p>}
          {ok2fa === "off" && <p className="adm-ok">2FA has been disabled.</p>}
          {error && setup2fa && <p className="adm-alert">{ERRORS[error] ?? error}</p>}

          {row?.totpEnabled ? (
            <form action={disableTotp} style={{ display: "grid", gap: 12 }}>
              <p className="adm-mute">Authenticator app 2FA is <strong>enabled</strong>. Enter your password to disable it.</p>
              <label>
                Current password
                <input name="current" type="password" autoComplete="current-password" required />
              </label>
              <button className="adm-btn" type="submit">Disable 2FA</button>
            </form>
          ) : pendingSecret && otpUri ? (
            <form action={enableTotp} style={{ display: "grid", gap: 12 }}>
              <p className="adm-mute">
                Add this account to Google Authenticator, Authy, or 1Password using the secret key below (or open the{" "}
                <a href={otpUri}>otpauth link</a>), then enter the 6-digit code to confirm.
              </p>
              <p>
                <code style={{ userSelect: "all", fontSize: 15, fontWeight: 600 }}>{pendingSecret}</code>
              </p>
              <label>
                6-digit verification code
                <input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required placeholder="123456" />
              </label>
              <button className="adm-btn" type="submit">Verify &amp; enable 2FA</button>
            </form>
          ) : (
            <form action={startTotpSetup} style={{ display: "grid", gap: 12 }}>
              <p className="adm-mute">Protect your portal account with a 6-digit code from an authenticator app.</p>
              <button className="adm-btn" type="submit">Set up 2FA</button>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
