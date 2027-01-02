import Link from "next/link";
import Page from "@/components/Page";
import { SocialIcon } from "@/components/site/Icon";
import { PAGES } from "@/lib/menu";
import { seo } from "@/lib/seo";
import { site } from "@/lib/site";
import { SOCIAL } from "@/lib/social";

export const metadata = seo("/links", "Links", "Every Bellorzy link in one place.");

export default function LinksPage() {
  return (
    <Page>
      <section className="x-links">
        <img src="/logo.svg" alt="Bellorzy" width="260" height="65" />
        <h1>See the Unseen</h1>
        <a className="x-main" href={site.actionHref} target="_blank" rel="noreferrer"><SocialIcon name="whatsapp" /><span>{site.actionLabel}</span></a>
        <ul>
          {SOCIAL.map((s) => <li key={s.k}><a href={s.u} target={s.k === "mail" ? undefined : "_blank"} rel="noreferrer"><SocialIcon name={s.k} /><span>{s.n}</span><small>{s.h}</small></a></li>)}
        </ul>
        <ul>{PAGES.map(([h, l]) => <li key={h}><Link href={h}><span>{l}</span></Link></li>)}</ul>
      </section>
    </Page>
  );
}
