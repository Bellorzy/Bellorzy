import { requireAdmin } from "@/lib/auth";
import { listAmbassadorApps } from "@/lib/data";
import { AMB_STATUSES } from "@/lib/statuses";
import { setAmbassadorStatus } from "../../actions";
import { Status } from "../controls";
import { Empty, Entry, Head, Mail, Tabs } from "../ui";

export const metadata = { title: "Ambassadors" };
const LABELS = { applied: "Applied", interview: "Interview", onboarding: "Onboarding", ambassador: "Ambassador", declined: "Declined" };

export default async function Ambassadors({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const all = await listAmbassadorApps();
  const rows = status ? all.filter((r) => r.status === status) : all;
  return (
    <>
      <Head title="Ambassadors">People who want to start a chapter at their college. Move them along as you talk to them.</Head>
      <Tabs items={[{ href: "/portal/ambassadors", label: "All", n: all.length, on: !status }, ...AMB_STATUSES.map((s) => ({ href: `/portal/ambassadors?status=${s}`, label: LABELS[s], n: all.filter((r) => r.status === s).length, on: status === s }))]} />
      {rows.length === 0 && <Empty title={status ? "Nobody at this step" : "No applications yet"}>They come from the form on the Ambassadors page.</Empty>}
      {rows.map((r) => (
        <Entry key={r.id} title={r.name} faded={r.status === "declined"} at={r.createdAt} verb="Applied"
          who={<><p>{[r.college, r.city, r.year].filter(Boolean).join(", ")}</p><p><Mail to={r.email} /></p>{r.phone && <p>{r.phone}</p>}</>}
          actions={<Status action={setAmbassadorStatus} id={r.id} options={AMB_STATUSES} value={r.status} labels={LABELS} />}>
          <p className="adm-said">{r.why}</p>
          {r.links && <p className="adm-mute">{r.links}</p>}
        </Entry>
      ))}
    </>
  );
}
