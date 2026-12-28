import { NextResponse } from "next/server";
import { newToken } from "@/lib/auth";
import { googleConfigured, safeNext } from "@/lib/user-auth";

/** Step 1: send the visitor to Google with a one-time state value (checked on return). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const portal = url.searchParams.get("for") === "portal";
  if (!googleConfigured()) return NextResponse.redirect(new URL(portal ? "/portal/login?error=google" : "/login?error=not-configured", url));
  const state = newToken();
  const origin = (process.env.SITE_URL || url.origin).replace(/\/+$/, "");
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  auth.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  auth.searchParams.set("response_type", "code");
  auth.searchParams.set("scope", "openid email profile");
  auth.searchParams.set("state", state);
  auth.searchParams.set("prompt", "select_account");
  const res = NextResponse.redirect(auth);
  const cookie = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 600 };
  res.cookies.set("bz_oauth_state", state, cookie);
  res.cookies.set("bz_oauth_next", safeNext(url.searchParams.get("next")), cookie);
  res.cookies.set("bz_oauth_for", portal ? "portal" : "site", cookie);
  return res;
}
