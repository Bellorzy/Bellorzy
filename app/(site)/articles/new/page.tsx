import type { Metadata } from "next";
import Page from "@/components/Page";
import { ArticleEditor } from "@/components/site/ArticleEditor";
import { requireSiteUser } from "@/lib/user-auth";

export const metadata: Metadata = { title: "Write an article", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewArticle() {
  const user = await requireSiteUser("/articles/new");
  return (
    <Page>
      <section className="x-narrow">
        <h1>Write an article</h1>
        <p className="lead">Writing as {user.name}. The team reads every article before it goes live.</p>
        <ArticleEditor />
      </section>
    </Page>
  );
}
