import { requireAdmin } from "@/lib/auth";
import { APPLICATION_STATUSES, listApplications } from "@/lib/data";
import { updateApplicationStatus } from "../../actions";
import { Status } from "../controls";
import { Empty, Entry, Head, Mail, Tabs, Tags } from "../ui";

export const metadata = { title: "Applications" };
const LABELS = { new: "New", reviewing: "Reviewing", accepted: "Accepted", declined: "Declined" };

export default async function Applications({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const all = await listApplications();
  const rows = status ? all.filter((r) => r.status === status) : all;
  return (
    <>
      <Head title="Applications">People who want to join the team that runs Bellorzy.</Head>
      <Tabs items={[{ href: "/portal/applications", label: "All", n: all.length, on: !status }, ...APPLICATION_STATUSES.map((s) => ({ href: `/portal/applications?status=${s}`, label: LABELS[s], n: all.filter((r) => r.status === s).length, on: status === s }))]} />
      {rows.length === 0 && <Empty title={status ? "Nobody at this step" : "No applications yet"}>They come from &ldquo;Help us run it&rdquo; on the Team page.</Empty>}
      {rows.map((a) => (
        <Entry key={a.id} title={a.name} faded={a.status === "declined"} at={a.createdAt} verb="Applied"
          who={<>{a.college && <p>{a.college}</p>}<p><Mail to={a.email} /></p></>}
          actions={<Status action={updateApplicationStatus} id={a.id} options={APPLICATION_STATUSES} value={a.status} labels={LABELS} />}>
          <Tags of={a.roles} />
          {a.message && <p className="adm-said">{a.message}</p>}
        </Entry>
      ))}
    </>
  );
}
