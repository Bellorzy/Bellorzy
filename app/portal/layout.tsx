import type { Metadata } from "next";
import "./portal.css";

export const metadata: Metadata = { title: { default: "Team Portal", template: "%s — Team Portal" }, robots: { index: false, follow: false } };

export default function PortalRoot({ children }: { children: React.ReactNode }) {
  return <div className="adm">{children}</div>;
}
