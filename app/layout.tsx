import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/site";
import "./globals.css";

const onest = localFont({ src: "./Onest-Variable.woff2", weight: "100 900", variable: "--font-onest" });
const description = "Explore Bellorzy’s open-source software, technology workshops, hackathons, articles and opportunities to learn, build and collaborate.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Bellorzy — See the Unseen", template: "%s | Bellorzy" },
  description,
  alternates: { canonical: "./" },
  twitter: { card: "summary_large_image" },
  manifest: "/site.webmanifest",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "32x32" }, { url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
  openGraph: { siteName: "Bellorzy", type: "website", locale: "en_IN", images: ["/og-image.png"] },
};
export const viewport: Viewport = { themeColor: "#1FA2FF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={onest.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
