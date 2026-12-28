import { requireUser } from "@/lib/auth";
import { publishTeamArticle } from "../../actions";

export const metadata = { title: "Write a team post" };

export default async function Write({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requireUser();
  const { error } = await searchParams;
  return (
    <>
      <header className="adm-head"><div><h1>Team post</h1><p className="adm-mute">Published straight away as {me.name}, with a Team badge. Community posts go through the review queue instead.</p></div></header>
      {error === "short" && <p className="adm-alert">Title needs 6+ characters and the article 300+.</p>}
      <form action={publishTeamArticle} className="adm-panel adm-form">
        <label>Title<input name="title" required maxLength={120} /></label>
        <label>Subtitle<input name="subtitle" maxLength={200} /></label>
        <div className="row"><label>Cover image link<input name="coverUrl" type="url" placeholder="https://…" /></label><label>Tags<input name="tags" placeholder="events, recap" /></label></div>
        <label>Article (Markdown)<textarea name="body" required style={{ minHeight: 380, fontFamily: "var(--f-m)", fontSize: 14 }} /></label>
        <div><button className="adm-btn red">Publish</button></div>
      </form>
    </>
  );
}
