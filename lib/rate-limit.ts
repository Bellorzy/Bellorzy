import { sql } from "drizzle-orm";
import { getDb, schema } from "./db";
import { hit } from "./http";

/**
 * DB-backed rate limiter so brute-force limits survive serverless restarts and multiple instances.
 * Falls back to the in-memory limiter if the DB is temporarily unreachable.
 */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);
  // A Date inside sql`` isn't converted for hosted Postgres, so pass ISO text with a cast.
  const nowSql = sql`${now.toISOString()}::timestamptz`;
  const nextSql = sql`${nextReset.toISOString()}::timestamptz`;
  try {
    const db = await getDb();
    const [row] = await db
      .insert(schema.rateLimits)
      .values({ key, count: 1, resetAt: nextReset })
      .onConflictDoUpdate({
        target: schema.rateLimits.key,
        set: {
          count: sql`CASE WHEN ${schema.rateLimits.resetAt} <= ${nowSql} THEN 1 ELSE ${schema.rateLimits.count} + 1 END`,
          resetAt: sql`CASE WHEN ${schema.rateLimits.resetAt} <= ${nowSql} THEN ${nextSql} ELSE ${schema.rateLimits.resetAt} END`,
        },
      })
      .returning({ count: schema.rateLimits.count });
    return (row?.count ?? 1) > limit;
  } catch (err) {
    console.warn("[rate-limit] DB unavailable, falling back to memory:", (err as Error).message);
    return hit(key, limit, windowMs);
  }
}
