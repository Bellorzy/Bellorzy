import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findTeamMember, finishPortalLogin } from "@/lib/portal-login";
import { safeNext, signInUser } from "@/lib/user-auth";

/** Step 2: Google sends the visitor back with a code; swap it for their verified profile. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const jar = await cookies();
  const expected = jar.get("bz_oauth_state")?.value;
  const next = safeNext(jar.get("bz_oauth_next")?.value);
  const portal = jar.get("bz_oauth_for")?.value === "portal";
  jar.delete("bz_oauth_for");
  jar.delete("bz_oauth_state");
  jar.delete("bz_oauth_next");
  const fail = (why: string) => NextResponse.redirect(new URL(portal ? `/portal/login?error=${why}` : `/login?error=${why}&next=${encodeURIComponent(next)}`, url));
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected) return fail("state");
  try {
    const origin = (process.env.SITE_URL || url.origin).replace(/\/+$/, "");
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: `${origin}/api/auth/google/callback`, grant_type: "authorization_code" }),
      signal: AbortSignal.timeout(10000),
    });
    if (!tokenRes.ok) return fail("google");
    const { access_token } = (await tokenRes.json()) as { access_token?: string };
    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { authorization: `Bearer ${access_token}` }, signal: AbortSignal.timeout(10000) });
    const info = (await infoRes.json()) as { sub?: string; email?: string; email_verified?: boolean; name?: string; picture?: string };
    if (!infoRes.ok || !info.email || info.email_verified !== true) return fail("email");
    if (portal) {
      const member = await findTeamMember(info.email);
      if (!member) return fail("notteam");
      return NextResponse.redirect(new URL(await finishPortalLogin(member, "Google"), url));
    }
    await signInUser({ sub: info.sub, email: info.email, name: info.name ?? "", picture: info.picture });
    return NextResponse.redirect(new URL(next, url));
  } catch (err) {
    console.error("[google]", err);
    return fail("google");
  }
}
