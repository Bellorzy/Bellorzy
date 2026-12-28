import { findInvite } from "@/lib/auth";
import { acceptInvite } from "../../actions";
import { Logo } from "../../Logo";

export const dynamic = "force-dynamic";

export default async function InvitePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ error?: string }> }) {
  const { token } = await params;
  const { error } = await searchParams;
  const invite = await findInvite(token);
  return (
    <main className="adm-auth">
      {invite ? (
        <form action={acceptInvite} className="adm-card">
          <Logo />
          <h1>Welcome, {invite.name.split(" ")[0]}</h1>
          <p className="adm-mute">Set a password for <b>{invite.email}</b> to join the admin panel as {invite.role === "admin" ? "an admin" : "a member"}.</p>
          {error && <p className="adm-alert">{error === "match" ? "The two passwords don't match." : error === "expired" ? "This invite has expired." : error}</p>}
          <input type="hidden" name="token" value={token} />
          <label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
          <label>Repeat password<input name="confirm" type="password" autoComplete="new-password" minLength={10} required /></label>
          <p className="adm-mute adm-small">At least 10 characters, with letters and numbers.</p>
          <button className="adm-btn">Create my account</button>
        </form>
      ) : (
        <div className="adm-card">
          <Logo />
          <h1>Invite not valid</h1>
          <p className="adm-mute">This link has expired or was already used. Ask an admin for a new one.</p>
          <a className="adm-btn" href="/portal/login">Go to sign in</a>
        </div>
      )}
    </main>
  );
}
