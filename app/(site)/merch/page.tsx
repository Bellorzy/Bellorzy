import type { Metadata } from "next";
import Page from "@/components/Page";
import { Shop } from "@/components/site/Shop";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Merch", description: "Bellorzy T-shirts, hoodies, stickers and more." };
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function MerchPage() {
  return (
    <Page title="Merch" lead="T-shirts, hoodies and stickers with the owl on them.">
      <section className="light"><div className="wrap"><Shop products={await getProducts()} /></div></section>
    </Page>
  );
}
