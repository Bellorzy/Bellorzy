// Loads the site's own content (lib/seed-data.ts). Safe to re-run: replaces events, team, stats and
// merch; upserts CodeOrbit and the welcome article. Never touches submissions, orders, users or the portal.
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function main() {
  const { getDb, schema } = await import("../lib/db");
  const s = await import("../lib/seed-data");
  const { readMinutes } = await import("../lib/data");
  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.delete(schema.events);
    await tx.insert(schema.events).values(s.seedEvents.map((e, i) => ({ ...e, sortOrder: i })));
    await tx.delete(schema.teamMembers);
    await tx.insert(schema.teamMembers).values(s.seedTeam.map((m, i) => ({ ...m, sortOrder: i })));
    await tx.delete(schema.siteStats);
    await tx.insert(schema.siteStats).values(Object.entries(s.seedStats).map(([key, value]) => ({ key, value })));
    for (const [i, p] of s.seedProducts.entries())
      await tx.insert(schema.products).values({ ...p, sortOrder: i }).onConflictDoUpdate({ target: schema.products.id, set: { name: p.name, category: p.category, description: p.description, sizes: p.sizes, colors: p.colors, images: p.images, sortOrder: i } });
    for (const p of s.seedProjects)
      await tx.insert(schema.projects).values({ ...p, status: "approved", publishedAt: new Date() }).onConflictDoUpdate({ target: schema.projects.slug, set: { title: p.title, tagline: p.tagline, description: p.description, repoUrl: p.repoUrl, tags: p.tags, official: true, status: "approved" } });
    const a = s.seedArticle;
    await tx.insert(schema.articles).values({ ...a, status: "published", readMinutes: readMinutes(a.body), publishedAt: new Date() }).onConflictDoNothing({ target: schema.articles.slug });
  });
  console.log(`Seeded ${s.seedEvents.length} events, ${s.seedTeam.length} team members, ${s.seedProducts.length} products, CodeOrbit and the welcome article.`);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
