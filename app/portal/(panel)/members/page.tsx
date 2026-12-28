import { requireAdmin } from "@/lib/auth";
import { listMembers } from "@/lib/data";
import { addMember, deactivateMember, setDesignation } from "../../actions";
import { when } from "../when";

export default async function Members({ searchParams }: { searchParams: Promise<{ added?: string; error?: string }> }) {
  const me = await requireAdmin();
  const { added, error } = await searchParams;
  const members = await listMembers();
  return (
    <>
      <header className="adm-head"><div><h1>Members</h1><p className="adm-mute">Who can sign in to the Team Portal, and their designations. Anyone listed here can sign in with their email or Google.</p></div></header>
      {added === "sent" && <p className="adm-ok">Added. We emailed them a link to sign in.</p>}
      {added === "nomail" && <p className="adm-alert">Added, but the welcome email wasn&apos;t sent. Ask them to open /portal/login and sign in with that email.</p>}
      {error === "self" && <p className="adm-alert">You can&apos;t change your own access.</p>}
      {error === "form" && <p className="adm-alert">Enter a name and a valid email.</p>}
      <form action={addMember} className="adm-panel adm-inline">
        <h2>Add a member</h2>
        <label>Name<input name="name" required /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Role<select name="role" defaultValue="member"><option value="member">Member</option><option value="admin">Admin</option></select></label>
        <button className="adm-btn">Add member</button>
      </form>
      <div className="adm-panel">
        <table className="adm-table">
          <thead><tr><th>Name</th><th>Designation &amp; role</th><th>Status</th><th>Last sign-in</th><th /></tr></thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className={m.active ? "" : "off"}>
                <td>{m.name}{m.id === me.id && <span className="adm-mute"> (you)</span>}<br /><span className="adm-mute adm-small">{m.email}</span></td>
                <td>
                  <form action={setDesignation} style={{ display: "flex", gap: 6 }}>
                    <input type="hidden" name="id" value={m.id} />
                    <input name="designation" defaultValue={m.designation ?? ""} placeholder="e.g. CTO" style={{ minWidth: 140 }} />
                    <select name="role" defaultValue={m.role} disabled={m.id === me.id}><option value="member">member</option><option value="admin">admin</option></select>
                    {m.id === me.id && <input type="hidden" name="role" value={m.role} />}
                    <button className="adm-btn ghost adm-btn-sm">Save</button>
                  </form>
                </td>
                <td>{!m.active ? "removed" : m.lastLoginAt ? "active" : "not signed in yet"}</td>
                <td>{when(m.lastLoginAt)}</td>
                <td>{m.active && m.id !== me.id && (
                  <form action={deactivateMember}><input type="hidden" name="id" value={m.id} /><button className="adm-link adm-danger">Remove access</button></form>
                )}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
