import { requireUser } from "@/lib/auth";
import { changePassword } from "../../actions";

const ERRORS: Record<string, string> = { match: "The new passwords don't match.", current: "Your current password is wrong." };

export default async function Account({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const me = await requireUser();
  const { error, ok } = await searchParams;
  return (
    <>
      <header className="adm-head"><div><h1>Account</h1><p className="adm-mute">{me.name} · {me.email} · {me.role}</p></div></header>
      <form action={changePassword} className="adm-panel adm-narrow">
        <h2>Change password</h2>
        {ok && <p className="adm-ok">Password changed.</p>}
        {error && <p className="adm-alert">{ERRORS[error] ?? error}</p>}
        <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
        <label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} required /></label>
        <label>Repeat new password<input name="confirm" type="password" autoComplete="new-password" minLength={10} required /></label>
        <button className="adm-btn">Update password</button>
      </form>
    </>
  );
}
