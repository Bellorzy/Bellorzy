"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { rupees, useCart } from "./Cart";

const CATS = [["all", "All"], ["tshirts", "T-shirts"], ["hoodies", "Hoodies"], ["accessories", "Accessories"], ["stickers", "Stickers"]] as const;

export function Shop({ products, open = true }: { products: Product[]; open?: boolean }) {
  const [cat, setCat] = useState<string>("all");
  const shown = products.filter((p) => cat === "all" || p.category === cat);
  if (products.length === 0) return <p className="lead">The shop isn&apos;t open yet. Check back soon.</p>;
  return (
    <>
      <div className="x-shop-bar">
        <div className="x-filters" role="group" aria-label="Category">
          {CATS.filter(([k]) => k === "all" || products.some((p) => p.category === k)).map(([k, l]) => (
            <button key={k} className="x-chip" aria-pressed={cat === k} onClick={() => setCat(k)}>{l} <small>{k === "all" ? products.length : products.filter((p) => p.category === k).length}</small></button>
          ))}
        </div>
        <span className="x-muted" style={{ fontSize: 14 }}>{open ? "Free shipping across India" : "You can’t order online yet"}</span>
      </div>
      <div className="x-grid-3" style={{ rowGap: 40 }}>
        {shown.map((p) => (
          <a href={`/merch/${p.id}`} className="x-prod" key={p.id}>
            <div className="x-prod-img">{p.images[0] && <img src={p.images[0]} alt={p.name} loading="lazy" />}</div>
            <div className="x-prod-row"><h2>{p.name}</h2><span className="x-price">{rupees(p.pricePaise)}</span></div>
            <div className="x-prod-row">
              <span className="x-muted" style={{ fontSize: 14 }}>{p.stock === 0 ? "Sold out" : p.sizes.length ? p.sizes.join(", ") : "One size"}</span>
              <span className="x-swatches">{p.colors.map((c) => <i key={c.name} style={{ background: c.hex }} title={c.name} />)}</span>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}

export function AddToCart({ p }: { p: Product }) {
  const cart = useCart();
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : null);
  const [color, setColor] = useState<string | null>(p.colors[0]?.name ?? null);
  const [qty, setQty] = useState(1);
  const [warn, setWarn] = useState(false);
  const soldOut = p.stock === 0;

  return (
    <div>
      {p.colors.length > 0 && (
        <div className="x-opt">
          <p className="x-label x-plain">Colour: {color}</p>
          <div className="x-opt-row">{p.colors.map((c) => <button key={c.name} className="x-color" style={{ background: c.hex }} aria-label={c.name} aria-pressed={color === c.name} onClick={() => setColor(c.name)} />)}</div>
        </div>
      )}
      {p.sizes.length > 0 && (
        <div className="x-opt">
          <p className="x-label x-plain" style={warn && !size ? { color: "var(--a1)" } : undefined}>{warn && !size ? "Pick a size" : "Size"}</p>
          <div className="x-opt-row">{p.sizes.map((s) => <button key={s} className="x-size" aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>)}</div>
        </div>
      )}
      <div className="x-opt x-btn-row">
        <div className="x-qty">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer">−</button>
          <span>{qty}</span>
          <button onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="More">+</button>
        </div>
        <button
          className="x-btn x-red" disabled={soldOut}
          onClick={() => {
            if (p.sizes.length && !size) return setWarn(true);
            cart.add({ id: p.id, name: p.name, size, color, pricePaise: p.pricePaise, image: p.images[0] ?? null }, qty);
          }}
        >
          {soldOut ? "Sold out" : `Add to cart, ${rupees(p.pricePaise * qty)}`}
        </button>
      </div>
    </div>
  );
}
