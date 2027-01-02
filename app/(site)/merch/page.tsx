import { seo } from "@/lib/seo";
import Page from "@/components/Page";
import { Shop } from "@/components/site/Shop";
import { getProducts } from "@/lib/data";
import { razorpayConfigured, simulatePayments } from "@/lib/razorpay";

export const metadata = seo("/merch", "Merch", "Bellorzy T-shirts, hoodies, stickers and more.");
// Served ready-made and refreshed every 5 minutes, or at once when the team saves a change in the portal.
export const revalidate = 300;

export default async function MerchPage() {
  return (
    <Page title="Merch" lead="T-shirts, hoodies and stickers with the owl on them.">
      <section className="light"><div className="wrap"><Shop products={await getProducts()} open={razorpayConfigured() || simulatePayments()} /></div></section>
    </Page>
  );
}
