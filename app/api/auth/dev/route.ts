import { NextResponse } from "next/server";
import { devLoginAllowed, safeNext, signInUser } from "@/lib/user-auth";

/** Local testing only (never in production, and only with ALLOW_DEV_LOGIN=1): sign in as any email. */
export async function GET(req: Request) {
  if (!devLoginAllowed()) return new NextResponse("Not found", { status: 404 });
  const url = new URL(req.url);
  const email = url.searchParams.get("email") || "dev@example.com";
  await signInUser({ email, name: url.searchParams.get("name") || email.split("@")[0] });
  return NextResponse.redirect(new URL(safeNext(url.searchParams.get("next")), url));
}
