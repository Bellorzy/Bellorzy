import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, schema } from "@/lib/db";
import { consumeAuthToken } from "@/lib/user-auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  const userId = await consumeAuthToken(token, "verify_email");
  if (!userId) {
    return NextResponse.redirect(new URL("/login?error=verify-expired", url));
  }
  const db = await getDb();
  await db
    .update(schema.users)
    .set({ emailVerified: true, emailVerifiedAt: new Date() })
    .where(eq(schema.users.id, userId));
  return NextResponse.redirect(new URL("/login?verified=1", url));
}
