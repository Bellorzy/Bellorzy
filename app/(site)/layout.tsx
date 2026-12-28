import { CartProvider } from "@/components/site/Cart";
import "./home.css";
import "./site.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <CartProvider>{children}</CartProvider>;
}
