import { requireAdmin } from "@/lib/auth";
import { getStats } from "@/lib/data";
import { saveStats } from "../../actions";

export const metadata = { title: "Site numbers" };

export default async function SiteNumbers({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const s = await getStats();
  return (
    <>
      <header className="adm-head"><div><h1>Site numbers</h1><p className="adm-mute">The four numbers on the home page. Keep them honest.</p></div></header>
      {saved && <p className="adm-ok">Saved.</p>}
      <form action={saveStats} className="adm-panel adm-form adm-narrow">
        <label>People in the community<input name="community" type="number" min={0} defaultValue={s.community} /></label>
        <label>Active builders<input name="builders" type="number" min={0} defaultValue={s.builders} /></label>
        <label>Workshops run<input name="workshops" type="number" min={0} defaultValue={s.workshops} /></label>
        <label>Community partnerships<input name="partnerships" type="number" min={0} defaultValue={s.partnerships} /></label>
        <div><button className="adm-btn red">Save</button></div>
      </form>
    </>
  );
}
