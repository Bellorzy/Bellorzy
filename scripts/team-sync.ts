// Sets who can sign in to the Team Portal from team.local.json (kept out of git, because it holds personal emails).
//   npm run team:sync                 add or update everyone in the file
//   npm run team:sync -- --only       also remove access for anyone not in the file
//   npm run team:sync -- --notify     also email people who are new
import { existsSync, readFileSync } from "node:fs";
import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { z } from "zod";
loadEnvConfig(process.cwd());

const Team = z
  .array(z.object({ name: z.string().min(2), email: z.string().email().transform((e) => e.toLowerCase()), role: z.enum(["admin", "member"]), designation: z.string().optional() }))
  .refine((t) => t.some((m) => m.role === "admin"), "The list needs at least one admin.")
  .refine((t) => new Set(t.map((m) => m.email)).size === t.length, "The same email is listed twice.");

async function main() {
  const file = "team.local.json";
  if (!existsSync(file)) throw new Error(`${file} not found. Copy team.example.json to ${file} and fill it in.`);
  const team = Team.parse(JSON.parse(readFileSync(file, "utf8")));
  const only = process.argv.includes("--only");
  const { getDb, schema } = await import("../lib/db");
  const db = await getDb();
  const before = await db.select().from(schema.adminUsers);
  const known = new Set(before.map((m) => m.email));

  for (const m of team) {
    const set = { name: m.name, role: m.role, active: true, ...(m.designation ? { designation: m.designation } : {}) };
    await db.insert(schema.adminUsers).values({ email: m.email, ...set }).onConflictDoUpdate({ target: schema.adminUsers.email, set });
    console.log(`${m.role.padEnd(6)}  ${m.name}`);
  }
  for (const m of before.filter((b) => b.active && !team.some((t) => t.email === b.email))) {
    if (only) {
      await db.update(schema.adminUsers).set({ active: false, inviteTokenHash: null }).where(eq(schema.adminUsers.id, m.id));
      await db.delete(schema.sessions).where(eq(schema.sessions.userId, m.id));
    }
    console.log(`${only ? "removed" : "NOT IN FILE, still has access"}  ${m.name} (${m.role})`);
  }
  if (process.argv.includes("--notify")) {
    const { sendUserEmail } = await import("../lib/email");
    const url = `${process.env.SITE_URL || "http://localhost:3000"}/portal/login`;
    for (const m of team.filter((t) => !known.has(t.email))) {
      const ok = await sendUserEmail(m.email, "You're on the Bellorzy Team Portal", `Welcome to the team, ${m.name.split(" ")[0]}`, "You now have access to the Bellorzy Team Portal. Sign in with this email address. You don't need a password.", "Open the Team Portal", url);
      console.log(`${ok ? "emailed" : "EMAIL NOT SENT"}  ${m.name}`);
    }
  }
  console.log(`\nDone: ${team.filter((m) => m.role === "admin").length} admins, ${team.filter((m) => m.role === "member").length} members, in ${process.env.DATABASE_URL ? "DATABASE_URL" : "the local database"}.`);
  process.exit(0);
}
main().catch((e) => { console.error(e instanceof z.ZodError ? e.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("\n") : (e as Error).message); process.exit(1); });
