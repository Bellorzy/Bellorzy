import path from "node:path";
import type { NextConfig } from "next";
import { SHORT, site } from "./lib/site";

const nextConfig: NextConfig = {
  // This folder is the project root (stops Next.js picking up stray lockfiles in parent folders).
  turbopack: { root: path.join(__dirname) },
  outputFileTracingRoot: path.join(__dirname),
  // PGlite (embedded Postgres used when DATABASE_URL is unset) ships WASM; keep it out of the server bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Photos are resized for each screen and sent in the smallest format the browser supports.
  images: { formats: ["image/avif", "image/webp"], minimumCacheTTL: 2678400 },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    // Old static-site URLs keep working.
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/projects.html", destination: "/projects", permanent: true },
      { source: "/links.html", destination: "/links", permanent: true },
      // Short links from the website plan. Temporary, because where they go can change.
      { source: "/join", destination: site.actionHref, permanent: false },
      ...SHORT.map(([source, destination]) => ({ source, destination, permanent: false })),
      // The enquiry form moved to its own page. A link that already chose what to ask for keeps its choice.
      { source: "/partner", has: [{ type: "query", key: "type" }], destination: "/services/enquiry", permanent: false },
      { source: "/admin", destination: "/portal", permanent: false },
      { source: "/admin/:path*", destination: "/portal/:path*", permanent: false },
    ];
  },
};

export default nextConfig;
