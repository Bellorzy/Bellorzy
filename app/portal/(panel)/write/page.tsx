import { requireUser } from "@/lib/auth";
import { publishTeamArticle } from "../../actions";
import { Save } from "../controls";
import { Head } from "../ui";

export const metadata = { title: "Write a post" };

export default async function Write({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const me = await requireUser();
  const { error } = await searchParams;
  return (
    <>
      <Head title="Write a post">It goes live straight away under your name, {me.name}, marked as from the team.</Head>
      {error === "short" && <p className="adm-alert">The title needs at least 6 characters, and the post at least 300.</p>}
      <form action={publishTeamArticle} className="adm-write">
        <input className="is-title" name="title" required minLength={6} maxLength={120} placeholder="Title" aria-label="Title" />
        <input className="is-sub" name="subtitle" maxLength={200} placeholder="One line that says what it's about" aria-label="Subtitle" />
        <textarea name="body" required minLength={300} placeholder="Write here. Markdown works: ## for a heading, **bold**, - for a list." aria-label="Post" />
        <div className="adm-form"><div className="row"><label>Cover picture link<input name="coverUrl" type="url" placeholder="https://" /></label><label>Tags, with commas between<input name="tags" placeholder="events, recap" /></label></div></div>
        <div><Save busy="Publishing…">Publish now</Save></div>
      </form>
    </>
  );
}
