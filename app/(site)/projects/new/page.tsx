import type { Metadata } from "next";
import Page from "@/components/Page";
import { ProjectForm } from "@/components/site/ProjectForm";
import { requireSiteUser } from "@/lib/user-auth";

export const metadata: Metadata = { title: "Add your project", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewProject() {
  const user = await requireSiteUser("/projects/new");
  return (
    <Page>
      <section className="x-narrow">
        <h1>Add your project</h1>
        <p className="lead">Signed in as {user.name}. The team reads every project before it goes live.</p>
        <ProjectForm />
      </section>
    </Page>
  );
}
