import Link from "next/link";
import { PENDING } from "@/lib/site";

const waits = (href: string) => PENDING.some(([from]) => href === from || href.startsWith(`${from}/`) || href.startsWith(`${from}?`));

/** A link inside the site. Pages that are not built yet are redirects, and those need a full page load to land on the right section. */
export default function Go({ href, children, ...rest }: { href: string; children: React.ReactNode; className?: string; onClick?: () => void; "aria-current"?: "page" }) {
  return waits(href) ? <a href={href} {...rest}>{children}</a> : <Link href={href} {...rest}>{children}</Link>;
}
