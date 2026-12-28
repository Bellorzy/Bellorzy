"use client";

import { useEffect, useRef } from "react";

const ROWS = [
  ["1st", "Gets the trophy"],
  ["2nd", "Gets the photo"],
  ["3rd", "Gets a mention"],
  ["4th", "Missed it by a point"],
  ["9th", "Demo crashed on stage"],
  ["17th", "First hackathon ever"],
  ["26th", "Learned Git that night"],
  ["41st", "Still fixing it at home"],
];

/** Results after third place stay dark until the light reaches them. */
export default function Results() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const light = (x: number, y: number) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--x", `${x - box.left}px`);
      el.style.setProperty("--y", `${y - box.top}px`);
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") light(e.clientX, e.clientY); };
    const touch = matchMedia("(hover: none)");
    // Without a mouse, the light sits mid-screen and scrolling moves the list through it.
    const onScroll = () => { if (touch.matches) light(innerWidth * 0.45, innerHeight * 0.55); };
    onScroll();
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <ol className="results" ref={list}>
      {ROWS.map(([place, what], i) => (
        <li key={place} className={i > 2 ? "unseen" : ""}><span>{place}</span><span>{what}</span></li>
      ))}
    </ol>
  );
}
