import { requireUser } from "@/lib/auth";
import { myTeamSubmissions, publishedPost } from "@/lib/data";
import { publishTeamArticle } from "../../actions";
import { Save } from "../controls";
import { Head } from "../ui";

export const metadata = { title: "Write a post" };

export default async function Write({ searchParams }: { searchParams: Promise<{ error?: string; edit?: string }> }) {
  const me = await requireUser();
  const { error, edit } = await searchParams;
  const admin = me.role === "admin";
  // Admins can edit anything published. Members can change their own until it is approved.
  const a = !edit ? undefined : admin ? await publishedPost(edit) : (await myTeamSubmissions(me.id)).posts.find((p) => p.id === edit && (p.status === "pending" || p.status === "rejected"));
  return (
    <>
      <Head title={a ? (admin ? "Edit post" : "Change your post") : "Write a post"}>{admin && a ? `By ${a.authorName}. ${a.status === "hidden" ? "It's hidden, so nobody sees your changes until you show it again." : "Your changes go live straight away."}` : admin ? `It goes live straight away under your name, ${me.name}, marked as from the team.` : "An admin reads it, then it goes live under your name. You'll see what they decide on your Overview."}</Head>
      {error === "short" && <p className="adm-alert">The title needs at least 6 characters, and the post at least 300.</p>}
      {error === "slow" && <p className="adm-alert">That&apos;s a lot of submissions. Try again in an hour.</p>}
      {!admin && a?.reviewNote && <p className="adm-alert">The admin said: {a.reviewNote}</p>}
      <form action={publishTeamArticle} className="adm-write" key={a?.id ?? "new"}>
        {a && <input type="hidden" name="id" value={a.id} />}
        <input className="is-title" name="title" required minLength={6} maxLength={120} defaultValue={a?.title} placeholder="Title" aria-label="Title" />
        <input className="is-sub" name="subtitle" maxLength={200} defaultValue={a?.subtitle} placeholder="One line that says what it's about" aria-label="Subtitle" />
        <textarea name="body" required minLength={300} defaultValue={a?.body} placeholder="Write here. Markdown works: ## for a heading, **bold**, - for a list." aria-label="Post" />
        <div className="adm-form"><div className="row"><label>Cover picture link<input name="coverUrl" type="url" defaultValue={a?.coverUrl ?? ""} placeholder="https://" /></label><label>Tags, with commas between<input name="tags" defaultValue={a?.tags.join(", ")} placeholder="events, recap" /></label></div></div>
        <div><Save busy={admin ? "Saving…" : "Sending…"}>{admin ? (a ? "Save changes" : "Publish now") : "Send for approval"}</Save></div>
      </form>
    </>
  );
}
