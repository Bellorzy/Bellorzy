import type { Metadata } from "next";
import Page from "@/components/Page";
import { Shop } from "@/components/site/Shop";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Merch", description: "Bellorzy T-shirts, hoodies, stickers and more." };
export const dynamic = "force-dynamic";

export default async function MerchPage() {
  return (
    <Page title="Merch" lead="T-shirts, hoodies and stickers with the owl on them.">
      <section className="light"><div className="wrap"><Shop products={await getProducts()} /></div></section>
    </Page>
  );
}
