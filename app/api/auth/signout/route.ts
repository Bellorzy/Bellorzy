import { NextResponse } from "next/server";
import { signOutUser } from "@/lib/user-auth";

export async function POST(req: Request) {
  await signOutUser();
  return NextResponse.redirect(new URL("/", req.url), 303);
}
