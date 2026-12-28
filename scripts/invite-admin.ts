// Creates the first admin (or any member) and prints a one-time link to set a password.
// Usage: npm run admin:invite -- you@example.com "Your Name" [admin|member]
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function main() {
  const [email, name, role = "admin"] = process.argv.slice(2);
  if (!email || !name) {
    console.error('Usage: npm run admin:invite -- you@example.com "Your Name" [admin|member]');
    process.exit(1);
  }
  const { createInvite } = await import("../lib/auth");
  const token = await createInvite(email, name, role === "member" ? "member" : "admin");
  const site = process.env.SITE_URL || "http://localhost:3000";
  console.log(`\nInvite for ${name} <${email}> as ${role}. Open this link (valid 7 days, works once):\n\n  ${site}/portal/invite/${token}\n`);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
