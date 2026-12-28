import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type DB = ReturnType<typeof drizzlePostgres<typeof schema>>;

// Kept on globalThis: Next.js can load this module more than once (route handlers vs pages),
// and the embedded database must only be opened once per process.
const g = globalThis as typeof globalThis & { __bzDb?: Promise<DB> | null };

/**
 * One shared database handle.
 * - DATABASE_URL set (Supabase / Neon / any Postgres): connects over the network.
 * - Not set (local dev): an embedded Postgres (PGlite) stored in .data/pglite, migrated on first use,
 *   so `npm run dev` works with zero setup.
 */
export function getDb(): Promise<DB> {
  if (!g.__bzDb) g.__bzDb = create().catch((e) => { g.__bzDb = null; throw e; });
  return g.__bzDb;
}

async function create(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  if (url) {
    // prepare:false keeps it compatible with transaction poolers (Supabase/Neon pooled URLs).
    // max_pipeline:1 sends one query at a time per connection. Several at once can hang in Supabase's transaction pooler.
    const client = postgres(url, { prepare: false, max_pipeline: 1, max: Number(process.env.DB_POOL_MAX ?? 5) });
    return drizzlePostgres(client, { schema });
  }
  // Builds load many pages in parallel, but only one process can open the embedded database. They use the seed content instead.
  if (process.env.NEXT_PHASE === "phase-production-build") throw new Error("DATABASE_URL is not set");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dir = process.env.PGLITE_DIR ?? ".data/pglite";
  const { mkdirSync } = await import("node:fs");
  mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "drizzle" });
  return db as unknown as DB;
}

export { schema };
