// Applies the SQL migrations in ./drizzle to DATABASE_URL (or the local embedded database).
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function main() {
  const url = process.env.DATABASE_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const client = postgres(url, { max: 1 });
    await migrate(drizzle(client), { migrationsFolder: "drizzle" });
    await client.end();
    console.log("Migrations applied to DATABASE_URL.");
  } else {
    const { getDb } = await import("../lib/db");
    await getDb(); // the embedded database migrates itself on open
    console.log("Migrations applied to the local embedded database (.data/pglite).");
  }
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
