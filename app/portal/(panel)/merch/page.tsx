import { requireAdmin } from "@/lib/auth";
import { allProductsForPortal } from "@/lib/data";
import { saveProduct } from "../../actions";
import { Save } from "../controls";
import { Empty, Head } from "../ui";

export const metadata = { title: "Products" };

export default async function Merch({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const products = await allProductsForPortal();
  const onSale = products.filter((p) => p.active).length;
  return (
    <>
      <Head title="Products">{onSale === 0 ? "The shop is closed: nothing is on sale. Set a real price and tick “On sale” to open it." : `${onSale} of ${products.length} on sale. Changes show in the shop straight away.`}</Head>
      {sp.saved && <p className="adm-ok">Saved.</p>}
      {sp.error && <p className="adm-alert">Enter a price of at least ₹1.</p>}
      {products.length === 0 && <Empty title="No products yet" />}
      {products.map((p) => (
        <details className="adm-fold has-photo" key={p.id}>
          <summary>
            {p.images[0] ? <img src={p.images[0]} alt="" width="64" height="64" loading="lazy" /> : <i />}
            <b>{p.name}</b><span>₹{(p.pricePaise / 100).toLocaleString("en-IN")}</span><span>{!p.active ? "Not on sale" : p.stock === 0 ? "Sold out" : p.stock === null ? "On sale" : `On sale, ${p.stock} left`}</span>
          </summary>
          <form action={saveProduct} className="adm-form">
            <input type="hidden" name="id" value={p.id} />
            <div className="row">
              <label>Name<input name="name" defaultValue={p.name} required /></label>
              <label>Price in ₹<input name="price" type="number" min={1} step="1" defaultValue={p.pricePaise / 100} required /></label>
              <label>Stock. Leave empty if made to order.<input name="stock" type="number" min={0} defaultValue={p.stock ?? ""} /></label>
              <label>Sizes, with commas between<input name="sizes" defaultValue={p.sizes.join(", ")} /></label>
            </div>
            <label>Description<textarea name="description" defaultValue={p.description} /></label>
            <label className="adm-check"><input type="checkbox" name="active" defaultChecked={p.active} /> On sale</label>
            <div><Save>Save</Save></div>
          </form>
        </details>
      ))}
    </>
  );
}
