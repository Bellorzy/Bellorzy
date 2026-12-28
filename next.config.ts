import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This folder is the project root (stops Next.js picking up stray lockfiles in parent folders).
  turbopack: { root: path.join(__dirname) },
  outputFileTracingRoot: path.join(__dirname),
  // PGlite (embedded Postgres used when DATABASE_URL is unset) ships WASM; keep it out of the server bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
  async redirects() {
    // Old static-site URLs keep working.
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/projects.html", destination: "/projects", permanent: true },
      { source: "/links.html", destination: "/links", permanent: true },
      { source: "/admin", destination: "/portal", permanent: false },
      { source: "/admin/:path*", destination: "/portal/:path*", permanent: false },
    ];
  },
};

export default nextConfig;
