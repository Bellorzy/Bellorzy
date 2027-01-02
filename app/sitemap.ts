import type { MetadataRoute } from "next";
import { getArticles, getEvents, getProducts, getProjects } from "@/lib/data";
import { abs } from "@/lib/seo";
import { SERVICES } from "@/lib/services";

export const revalidate = 300;

/** Every public page. Things that are hidden or waiting for review are not in these lists, so they are never here. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, projects, articles, products] = await Promise.all([getEvents(), getProjects(), getArticles(), getProducts()]);
  return [
    ...["/", "/about", "/articles", "/services", ...SERVICES.map((s) => `/services/${s.slug}`), "/events", "/labs", "/projects", "/community", "/ambassador", "/team", "/partner", "/links", "/merch", "/guidelines", "/privacy", "/terms", "/accessibility"],
    ...events.map((e) => `/events/${e.id}`), ...projects.map((p) => `/projects/${p.slug}`), ...products.map((p) => `/merch/${p.id}`),
  ].map((path) => ({ url: abs(path === "/" ? "" : path) } as MetadataRoute.Sitemap[number]))
    .concat(articles.map((a) => ({ url: abs(`/articles/${a.slug}`), lastModified: a.updatedAt ?? a.publishedAt ?? undefined })));
}
