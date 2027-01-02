import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

/** Test copies of the site stay out of search, so they never compete with the real one. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/portal", "/account", "/login", "/signin", "/reset-password", "/merch/checkout", "/merch/order/"] }, sitemap: abs("/sitemap.xml") };
}
