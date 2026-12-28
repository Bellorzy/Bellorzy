import { requireAdmin } from "@/lib/auth";
import { listMessages } from "@/lib/data";
import { toggleMessage } from "../../actions";
import { Save } from "../controls";
import { Empty, Entry, Head, Mail } from "../ui";

export const metadata = { title: "Messages" };

export default async function Messages() {
  await requireAdmin();
  const rows = await listMessages();
  return (
    <>
      <Head title="Messages">From the contact form. The ones still waiting come first.</Head>
      {rows.length === 0 && <Empty title="No messages yet">When someone writes to us from the site, it lands here.</Empty>}
      {rows.map((m) => (
        <Entry key={m.id} title={m.name} faded={m.handled} at={m.createdAt} verb="Sent" who={<p><Mail to={m.email} subject="Re: your message to Bellorzy" /></p>}
          actions={(
            <form action={toggleMessage}>
              <input type="hidden" name="id" value={m.id} /><input type="hidden" name="handled" value={m.handled ? "0" : "1"} />
              <Save className={`adm-btn adm-btn-sm${m.handled ? " is-ghost" : ""}`}>{m.handled ? "Reopen" : "Mark as answered"}</Save>
            </form>
          )}>
          <p className="adm-said">{m.body}</p>
        </Entry>
      ))}
    </>
  );
}
