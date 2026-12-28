import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { login } from "../actions";
import { Logo } from "../Logo";

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  wrong: "That email and password don't match an active account.",
  slow: "Too many attempts. Wait 15 minutes and try again.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getUser()) redirect("/portal");
  const { error } = await searchParams;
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
