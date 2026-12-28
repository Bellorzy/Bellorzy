import Link from "next/link";
import Owl from "@/components/Owl";
import { full, when } from "./when";

export function Head({ title, children, side }: { title: string; children?: React.ReactNode; side?: React.ReactNode }) {
  return <header className="adm-head"><div><h1>{title}</h1>{children && <p>{children}</p>}</div>{side}</header>;
}

/** Nothing here: the owl sleeps, and says where things will come from. */
export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="adm-empty">
      <Owl asleep className="adm-owl is-asleep" />
      <div><h2>{title}</h2>{children && <p>{children}</p>}</div>
    </div>
  );
}

export function Tabs({ items }: { items: { href: string; label: string; n?: number; on: boolean }[] }) {
  return <nav className="adm-tabs" aria-label="Filter">{items.map((t) => <Link key={t.href} href={t.href} aria-current={t.on ? "page" : undefined}>{t.label}{t.n !== undefined && <small>{t.n}</small>}</Link>)}</nav>;
}

/** One entry: who it is on the left, what they said on the right. */
export function Entry({ title, who, at, verb = "", faded, actions, children }: { title: React.ReactNode; who: React.ReactNode; at?: Date | null; verb?: string; faded?: boolean; actions?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <article className={`adm-entry${faded ? " is-faded" : ""}`}>
      <div className="adm-who"><h3>{title}</h3>{who}{at && <time title={full(at)}>{verb && `${verb} `}{when(at)}</time>}</div>
      <div className="adm-what">{children}{actions}</div>
    </article>
  );
}

export const Mail = ({ to, subject }: { to: string; subject?: string }) => <a className="adm-link" href={`mailto:${to}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`}>{to}</a>;
export const Tags = ({ of }: { of: string[] }) => (of.length ? <p className="adm-tags">{of.map((t) => <span key={t}>{t}</span>)}</p> : null);
