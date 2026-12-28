import { eq } from "drizzle-orm";
import { encode } from "uqr";
import { requireUser } from "@/lib/auth";
import { getDb, schema } from "@/lib/db";
import { buildOtpAuthUri } from "@/lib/totp";
import { Save } from "../controls";
import { Head } from "../ui";
import { disableTotp, enableTotp, startTotpSetup } from "../../actions";

export const metadata = { title: "Your account" };

/** Drawn here on the server, so the key never goes to an outside QR service. */
function Qr({ text }: { text: string }) {
  const { data, size } = encode(text, { border: 4 });
  const d = data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <svg className="adm-qr" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role="img" aria-label="QR code for your authenticator app">
      <path fill="#fff" d={`M0 0h${size}v${size}H0z`} /><path fill="#0a1230" d={d} />
    </svg>
  );
}

export default async function Account({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; setup2fa?: string; ok2fa?: string }>;
}) {
  const me = await requireUser();
  const { error, setup2fa, ok2fa } = await searchParams;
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
      <Head title="Your account">{me.name}, {me.email}. {me.role === "admin" ? "You're an admin, so you can change everything." : "You can see your own work here. An admin can change your designation."}</Head>

      <section className="adm-section adm-setting">
        <div>
          <h2>Authenticator app</h2>
          <p>{row?.totpEnabled ? "On. Each time you sign in, we also ask for a code from your authenticator app." : "Off. Turn it on to also ask for a code from an app on your phone, so someone who gets into your email or Google account still can't get in here."}</p>
        </div>
        <div className="adm-form">
          {ok2fa === "1" && <p className="adm-ok">Your authenticator is on. We&apos;ll ask for its code each time you sign in.</p>}
          {ok2fa === "off" && <p className="adm-ok">Your authenticator is off. You can delete Bellorzy Portal from the app.</p>}
          {error === "totp" && <p className="adm-alert">That 6-digit code didn&apos;t match. Try again.</p>}
          {row?.totpEnabled ? (
            <form action={disableTotp} className="adm-form">
              <label>6-digit code from the app<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required /></label>
              <div><Save className="adm-btn is-ghost">Turn it off</Save></div>
            </form>
          ) : pendingSecret && otpUri ? (
            <form action={enableTotp} className="adm-form">
              <p>1. Open Google Authenticator, or a similar app, and scan this.</p>
              <Qr text={otpUri} />
              <p className="adm-mute">On your phone now? <a className="adm-link" href={otpUri}>Open it in the app</a>. If you can&apos;t scan it, type in this key:</p>
              <code className="adm-key">{pendingSecret.replace(/(.{4})(?=.)/g, "$1 ")}</code>
              <label>2. Type the 6-digit code it shows<input name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required /></label>
              <div><Save busy="Checking…">Turn it on</Save></div>
            </form>
          ) : (
            <form action={startTotpSetup}><Save busy="Starting…">Set it up</Save></form>
          )}
        </div>
      </section>
    </>
  );
}
