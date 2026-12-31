"use client";

import { useEffect, useRef, useState } from "react";

/** A row of cards that slides sideways: by swipe, trackpad, keyboard or the two buttons. The line underneath shows how far along you are. */
export default function Rail({ id, title, intro, children }: { id: string; title: string; intro: React.ReactNode; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [view, setView] = useState({ size: 1, at: 0 });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const read = () => setView({ size: Math.min(1, el.clientWidth / el.scrollWidth), at: Math.max(0, Math.min(1, el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth))) });
    read();
    el.addEventListener("scroll", read, { passive: true });
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => { el.removeEventListener("scroll", read); watch.disconnect(); };
  }, []);

  const move = (way: 1 | -1) => {
    const el = list.current;
    const card = el?.firstElementChild?.getBoundingClientRect().width ?? 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: way * (card + 24), behavior: calm ? "auto" : "smooth" });
  };
  const slides = view.size < 0.995;

  return (
    <div className="rail">
      <div className="rail-top">
        <h2 id={id}>{title}</h2>
        {slides && (
          <div className="rail-keys">
            <button type="button" onClick={() => move(-1)} disabled={view.at < 0.01} aria-label={`${title}: back`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" onClick={() => move(1)} disabled={view.at > 0.99} aria-label={`${title}: next`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
          </div>
        )}
      </div>
      <div className="rail-row">
        <div className="rail-intro">{intro}</div>
        <ul ref={list}>{children}</ul>
      </div>
      {slides && <div className="rail-line" aria-hidden="true"><i style={{ width: `${view.size * 100}%`, left: `${view.at * (1 - view.size) * 100}%` }} /></div>}
    </div>
  );
}
