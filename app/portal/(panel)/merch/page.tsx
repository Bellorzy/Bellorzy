import { requireAdmin } from "@/lib/auth";
import { allProductsForPortal } from "@/lib/data";
import { saveProduct } from "../../actions";

export const metadata = { title: "Products" };

export default async function Merch({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const products = await allProductsForPortal();
  return (
    <>
      <header className="adm-head"><div><h1>Products</h1><p className="adm-mute">Prices, stock and what&rsquo;s on sale. Changes show on /merch immediately. Seed prices are placeholders — set real ones before launch.</p></div></header>
      {sp.saved && <p className="adm-ok">Saved.</p>}
      {sp.error && <p className="adm-alert">Enter a price of at least ₹1.</p>}
      <div className="adm-list">
        {products.map((p) => (
          <form action={saveProduct} className="adm-item adm-form" key={p.id}>
            <input type="hidden" name="id" value={p.id} />
            <div className="adm-item-top"><h3>{p.name}</h3><span className="adm-chips"><span>{p.category}</span>{!p.active && <span>hidden</span>}</span></div>
            <div className="row">
              <label>Name<input name="name" defaultValue={p.name} /></label>
              <label>Price (₹)<input name="price" type="number" min={1} step="1" defaultValue={p.pricePaise / 100} /></label>
              <label>Stock (blank = made to order)<input name="stock" type="number" min={0} defaultValue={p.stock ?? ""} /></label>
              <label>Sizes (comma-separated)<input name="sizes" defaultValue={p.sizes.join(", ")} /></label>
            </div>
            <label>Description<textarea name="description" defaultValue={p.description} style={{ minHeight: 60 }} /></label>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="active" defaultChecked={p.active} style={{ width: "auto" }} /> On sale</label>
              <button className="adm-btn adm-btn-sm">Save</button>
            </div>
          </form>
        ))}
      </div>
    </>
  );
}
