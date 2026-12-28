import { requireAdmin } from "@/lib/auth";
import { listMembers } from "@/lib/data";
import { addMember, deactivateMember, resetAuthenticator, setDesignation } from "../../actions";
import { Confirm, Save } from "../controls";
import { Head } from "../ui";
import { when } from "../when";

export const metadata = { title: "Members" };

export default async function Members({ searchParams }: { searchParams: Promise<{ added?: string; error?: string; reset?: string }> }) {
  const me = await requireAdmin();
  const { added, error, reset } = await searchParams;
  const members = await listMembers();
  const active = members.filter((m) => m.active);
  const groups = [["Admins", active.filter((m) => m.role === "admin")], ["Members", active.filter((m) => m.role !== "admin")]] as const;
  const removed = members.filter((m) => !m.active);
  return (
    <>
      <Head title="Members">Only people listed here can sign in to the portal, with an emailed code or Google.</Head>
      {added === "sent" && <p className="adm-ok">Added. We emailed them a link to sign in.</p>}
      {added === "nomail" && <p className="adm-ok">Added. No welcome email went out, so send them the link to /portal/login yourself.</p>}
      {reset && <p className="adm-ok">Authenticator reset. They&apos;re signed out, and we emailed them what to do next.</p>}
      {error === "self" && <p className="adm-alert">You can&apos;t change your own access.</p>}
      {error === "form" && <p className="adm-alert">Enter a name and a valid email.</p>}
      <form action={addMember} className="adm-slab adm-new-member">
        <label>Name<input name="name" required minLength={2} autoComplete="off" /></label>
        <label>Email<input name="email" type="email" required autoComplete="off" /></label>
        <label>Can do<select name="role" defaultValue="member"><option value="member">Own tasks, posts and events</option><option value="admin">Everything, as an admin</option></select></label>
        <Save busy="Adding…">Add person</Save>
      </form>
      {groups.map(([name, list]) => list.length > 0 && (
        <section className="adm-section" key={name}>
          <h2>{name}</h2>
          {list.map((m) => (
            <details className="adm-fold is-person" key={m.id}>
              <summary><span><b>{m.name}{m.id === me.id && " (you)"}</b>{m.email}</span><span>{m.designation ?? ""}</span><span>{m.lastLoginAt ? `Seen ${when(m.lastLoginAt)}` : "Not signed in yet"}</span></summary>
              <div className="adm-form">
                <form action={setDesignation} className="row">
                  <input type="hidden" name="id" value={m.id} />
                  <label>Designation<input name="designation" defaultValue={m.designation ?? ""} maxLength={80} placeholder="Events lead" /></label>
                  {m.id === me.id ? <input type="hidden" name="role" value={m.role} /> : <label>Can do<select name="role" defaultValue={m.role}><option value="member">Own tasks, posts and events</option><option value="admin">Everything, as an admin</option></select></label>}
                  <Save>Save</Save>
                </form>
                {m.totpEnabled && (m.id === me.id
                  ? <p className="adm-mute">Your authenticator is on. If you lose your phone, another admin can reset it here.</p>
                  : <div className="adm-reset"><p className="adm-mute">Authenticator on. Lost their phone? Call them first to be sure it&apos;s really them.</p><Confirm action={resetAuthenticator} id={m.id} ask="Reset authenticator" yes={`Reset it for ${m.name.split(" ")[0]}`} /></div>)}
                {m.id !== me.id && <Confirm action={deactivateMember} id={m.id} ask="Remove access" yes={`Remove ${m.name.split(" ")[0]}`} />}
              </div>
            </details>
          ))}
        </section>
      ))}
      {removed.length > 0 && (
        <section className="adm-section">
          <h2>No longer have access</h2>
          {removed.map((m) => (
            <form action={addMember} className="adm-gone" key={m.id}>
              <input type="hidden" name="name" value={m.name} /><input type="hidden" name="email" value={m.email} /><input type="hidden" name="role" value="member" />
              <span><b>{m.name}</b>{m.email}</span><Save className="adm-link" busy="Adding…">Let them back in as a member</Save>
            </form>
          ))}
        </section>
      )}
    </>
  );
}
