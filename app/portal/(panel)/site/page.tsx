import { requireAdmin } from "@/lib/auth";
import { getStats } from "@/lib/data";
import { saveStats } from "../../actions";
import { Save } from "../controls";
import { Head } from "../ui";

export const metadata = { title: "Site numbers" };
const FIELDS = [["community", "members in the community"], ["builders", "students building with us"], ["workshops", "workshops"], ["partnerships", "hackathon partnerships"]] as const;

export default async function SiteNumbers({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const s = await getStats();
  return (
    <>
      <Head title="Site numbers">These four show on the About page. Click a number to change it, and keep them honest.</Head>
      {saved && <p className="adm-ok">Saved. The site is up to date.</p>}
      <form action={saveStats} className="adm-numbers">
        {FIELDS.map(([key, label]) => <label key={key}><input name={key} type="number" min={0} required defaultValue={s[key]} />{label}</label>)}
        <Save>Save numbers</Save>
      </form>
    </>
  );
}
