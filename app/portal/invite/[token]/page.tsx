import { findInvite } from "@/lib/auth";
import { acceptInvite } from "../../actions";
import { Gate } from "../../Gate";

export const dynamic = "force-dynamic";

export default async function InvitePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ error?: string }> }) {
  const { token } = await params;
  const { error } = await searchParams;
  const invite = await findInvite(token);
  if (!invite) {
    return (
      <Gate tone="night" mood="no">
        <h1>Invite not valid</h1>
        <p className="gate-lead">This link has expired or was already used. Ask an admin for a new one.</p>
        <a className="gate-button" href="/portal/login">Go to sign in</a>
      </Gate>
    );
  }
  return (
    <Gate tone="day" lit={1}>
      <h1>Welcome, {invite.name.split(" ")[0]}</h1>
      <p className="gate-lead">Set a password for <b>{invite.email}</b> to join the Team Portal as {invite.role === "admin" ? "an admin" : "a member"}.</p>
      {error && <p className="gate-error" role="alert">{error === "match" ? "The two passwords don't match." : error === "expired" ? "This invite has expired." : error}</p>}
      <form action={acceptInvite} className="gate-fields">
        <input type="hidden" name="token" value={token} />
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
        <label>Repeat password<input name="confirm" type="password" autoComplete="new-password" minLength={10} required /></label>
        <p>At least 10 characters, with letters and numbers.</p>
        <button className="gate-button">Create my account</button>
      </form>
    </Gate>
  );
}
