"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = { key: string; id: string; name: string; size: string | null; color: string | null; qty: number; pricePaise: number; image: string | null };
type Cart = {
  items: CartItem[];
  add: (i: Omit<CartItem, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "bz-cart-v1";
export const rupees = (p: number) => "₹" + (p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setItems(JSON.parse(raw)); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }, [items, loaded]);

  const add = useCallback<Cart["add"]>((i, qty = 1) => {
    const key = [i.id, i.size ?? "", i.color ?? ""].join("|");
    setItems((cur) => {
      const ex = cur.find((c) => c.key === key);
      return ex ? cur.map((c) => (c.key === key ? { ...c, qty: Math.min(10, c.qty + qty) } : c)) : [...cur, { ...i, key, qty }];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((key: string, qty: number) => setItems((cur) => cur.map((c) => (c.key === key ? { ...c, qty: Math.max(1, Math.min(10, qty)) } : c))), []);
  const remove = useCallback((key: string) => setItems((cur) => cur.filter((c) => c.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({ items, add, setQty, remove, clear, open, openDrawer: () => setOpen(true), closeDrawer: () => setOpen(false) }), [items, add, setQty, remove, clear, open]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <Drawer />
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

function Drawer() {
  const { items, open, openDrawer, closeDrawer, setQty, remove } = useCart();
  const total = items.reduce((n, i) => n + i.qty * i.pricePaise, 0);
  const count = items.reduce((n, i) => n + i.qty, 0);
  return (
    <>
      {count > 0 && !open && <button className="x-cartpill" onClick={openDrawer}>Cart <b>{count}</b></button>}
      <div className={`x-drawer-bg${open ? " x-open" : ""}`} onClick={closeDrawer} />
      <aside className={`x-drawer${open ? " x-open" : ""}`} aria-label="Cart" inert={!open}>
        <div className="x-drawer-h">
          <h3>Your cart</h3>
          <button className="x-x" onClick={closeDrawer} aria-label="Close cart">✕</button>
        </div>
        <div className="x-drawer-b" data-lenis-prevent>
          {items.length === 0 ? (
            <p className="x-muted" style={{ padding: "24px 0" }}>Nothing here yet.</p>
          ) : (
            items.map((i) => (
              <div className="x-line-item" key={i.key}>
                {i.image ? <img src={i.image} alt="" /> : <span />}
                <div>
                  <b>{i.name}</b>
                  <small>{[i.size, i.color].filter(Boolean).join(" · ")}</small>
                  <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 6 }}>
                    <div className="x-qty" style={{ height: 32 }}>
                      <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Fewer">−</button>
                      <span>{i.qty}</span>
                      <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="More">+</button>
                    </div>
                    <button className="x-rm" onClick={() => remove(i.key)}>Remove</button>
                  </div>
                </div>
                <span className="x-price">{rupees(i.pricePaise * i.qty)}</span>
              </div>
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="x-drawer-f">
            <div className="x-total"><span>Subtotal</span><span>{rupees(total)}</span></div>
            <small className="x-muted">Shipping across India is included. Prices are confirmed at checkout.</small>
            <a href="/merch/checkout" className="x-btn x-red" onClick={closeDrawer} style={{ justifyContent: "center" }}>Checkout</a>
          </div>
        )}
      </aside>
    </>
  );
}
