import { sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    await db.execute(sql`select 1`);
    return json({ ok: true, database: process.env.DATABASE_URL ? "postgres" : "embedded" });
  } catch (err) {
    return json({ ok: false, database: "unreachable", error: (err as Error).message }, 503);
  }
}
