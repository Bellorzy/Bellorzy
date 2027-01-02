import type { Metadata } from "next";
import { site } from "./site";

/** Title, description, address and share card for a page. */
export const seo = (path: string, title: string, description: string, more: Metadata = {}): Metadata => ({
  title, description, alternates: { canonical: path },
  openGraph: { siteName: "Bellorzy", type: "website", url: path, title, description, images: ["/og-image.png"], locale: "en_IN", ...more.openGraph },
  twitter: { card: "summary_large_image", title, description },
  ...("robots" in more && { robots: more.robots }),
});
export const abs = (path: string) => (/^https?:/.test(path) ? path : `${site.url}${path}`);
/** Home > Events > Origin */
export const crumbs = (...list: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...list].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});
