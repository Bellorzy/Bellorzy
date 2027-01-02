import Link from "next/link";

type Props = { href: string; children: React.ReactNode; className?: string; onClick?: () => void; "aria-current"?: "page" | "true"; "aria-label"?: string };
/** A link. Inside the site it opens without a reload. WhatsApp (/join) and other websites open in a new tab. */
export default function Go({ href, children, ...rest }: Props) {
  if (href === "/join" || /^https?:/.test(href)) return <a href={href} target="_blank" rel="noreferrer" {...rest}>{children}</a>;
  if (/^(mailto:|#)/.test(href)) return <a href={href} {...rest}>{children}</a>;
  return <Link href={href} {...rest}>{children}</Link>;
}
