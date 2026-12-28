import Page from "@/components/Page";
import type { Metadata } from "next";
import { getSiteUser } from "@/lib/user-auth";
import { Checkout } from "@/components/site/Checkout";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await getSiteUser();
  return (
    <Page>
    <section className="x-narrow x-wide">
      <h1>Checkout</h1>
      <Checkout user={user ? { name: user.name, email: user.email } : null} />
    </section>
    </Page>
  );
}
