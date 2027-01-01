"use client";

import { useEffect, useRef } from "react";
import { owl } from "./owl-paths";

/**
 * A timeline you travel down. As the page scrolls, the line fills, the owl's beak leads the way and each stop lights up.
 * Without JavaScript, or when someone asks for less motion, every stop is simply lit.
 */
export default function Journey({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current!;
    const stops = [...el.querySelectorAll<HTMLElement>("li")];
    let frame = 0, now = -1;

    const step = () => {
      frame = 0;
      const end = stops.at(-1)!.offsetTop;
      const goal = Math.max(0, Math.min(end, innerHeight * 0.55 - el.getBoundingClientRect().top - 14));
      now = now < 0 ? goal : now + (goal - now) * 0.18;
      if (Math.abs(goal - now) < 0.4) now = goal;
      el.style.setProperty("--at", `${now.toFixed(1)}px`);
      for (const s of stops) s.classList.toggle("is-ahead", s.offsetTop > now + 6);
      if (now !== goal) frame = requestAnimationFrame(step);
    };
    const move = () => { if (!frame) frame = requestAnimationFrame(step); };

    el.classList.add("is-moving");
    step();
    addEventListener("scroll", move, { passive: true });
    addEventListener("resize", move);
    return () => {
      removeEventListener("scroll", move);
      removeEventListener("resize", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="c-journey" ref={box}>
      <ol>{children}</ol>
      <span className="c-trail" aria-hidden="true" />
      <svg className="c-guide" viewBox="302 223 40 56" aria-hidden="true"><path d={owl.beak} /></svg>
    </div>
  );
}
