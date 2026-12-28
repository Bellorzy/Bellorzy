import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/** Unified auth route: redirect legacy /signin links to /login while preserving query params. */
export default async function SignInRedirect({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (sp.next) qs.set("next", sp.next);
  if (sp.error) qs.set("error", sp.error);
  const query = qs.toString();
  redirect(query ? `/login?${query}` : "/login");
}
