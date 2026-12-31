"use client";

import { useEffect, useRef } from "react";
import Owl, { owlLook } from "./Owl";

const INK = "#0a1230", AZURE = "#1fa2ff", BLUE = "#2b55ff", EMBER = "#ff7a47";
/** Where the owl's eyes are on the 508 x 504 board. */
const EYE = { x: 254, y: 350 };
const HALF = 0.6; // half the width of its gaze, in radians
const REST_AFTER = 20; // seconds of looking around on its own, so it does not distract someone who is reading

type Dot = { x: number; y: number; r: number; c: string; angle: number; far: number };
const DOTS: Dot[] = [];
for (let row = 0; row < 14; row++) for (let col = 0; col < 14; col++) {
  const x = 20 + col * 36, y = 18 + row * 36, k = (row * 7 + col * 4 + ((row * col) % 5)) % 13;
  if (Math.hypot(x - EYE.x, y - 392) < 142) continue; // the owl sits here
  const far = Math.hypot(x - EYE.x, y - EYE.y);
  DOTS.push({ x, y, r: 3.5 + (Math.min(far, 340) / 340) * (k % 3 === 0 ? 7.5 : 4), c: k === 4 ? EMBER : [AZURE, INK, BLUE, INK][k % 4], angle: Math.atan2(x - EYE.x, EYE.y - y), far });
}
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** 1 inside the gaze, 0 outside, soft at the edge. */
const seen = (d: Dot, gaze: number) => { const t = Math.max(0, Math.min(1, (HALF + 0.1 - Math.abs(turn(d.angle - gaze))) / 0.2)); return t * t * (3 - 2 * t); };

/** See the unseen: a field of faint dots that come into colour where the owl looks. It looks around by itself, and follows a mouse or finger. */
export default function Sight() {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const lit = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = DOTS.map((d) => seen(d, 0));
    let frame = 0, gaze = 0, start = 0, visible = false, blinkAt = 3;
    let hand: { x: number; y: number; at: number } | null = null;

    const step = (ms: number) => {
      frame = 0;
      if (!visible) return;
      start ||= ms;
      const t = (ms - start) / 1000;
      const m = svg.current!.getScreenCTM()!;
      const following = hand !== null && ms - hand.at < 2500;
      const resting = !following && t > REST_AFTER;

      let goal = resting ? 0 : 0.95 * Math.sin(t * 0.75);
      if (following) { const p = new DOMPoint(hand!.x, hand!.y).matrixTransform(m.inverse()); goal = Math.atan2(p.x - EYE.x, EYE.y - p.y); }
      gaze = turn(gaze + turn(goal - gaze) * 0.07);
      if (!following) { const p = new DOMPoint(EYE.x + Math.sin(gaze) * 260, EYE.y - Math.cos(gaze) * 260).matrixTransform(m); owlLook(p.x, p.y); }

      let busy = !resting || Math.abs(gaze) > 0.004;
      DOTS.forEach((d, i) => {
        const to = seen(d, gaze);
        now[i] += (to - now[i]) * 0.14;
        if (Math.abs(to - now[i]) > 0.01) busy = true; else now[i] = to;
        // A slow ripple runs outwards through whatever is lit.
        const ripple = resting ? 1 : 1 + 0.13 * Math.sin(t * 2.6 - d.far * 0.028);
        lit.current[i]!.setAttribute("r", (d.r * now[i] * ripple).toFixed(2));
      });
      if (t > blinkAt && !resting) { blinkAt = t + 3.5 + Math.random() * 2; box.current!.classList.add("blink"); setTimeout(() => box.current?.classList.remove("blink"), 340); }
      if (busy) frame = requestAnimationFrame(step);
    };
    const wake = () => { if (!frame && visible) frame = requestAnimationFrame(step); };
    const onPointer = (e: PointerEvent) => {
      if (!visible) return;
      hand = { x: e.clientX, y: e.clientY, at: performance.now() };
      if ((hand.at - start) / 1000 > REST_AFTER) { start = hand.at; blinkAt = 3; }
      wake();
    };
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { start = 0; blinkAt = 3; wake(); } }, { threshold: 0.15 });

    watch.observe(box.current!);
    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("pointerdown", onPointer, { passive: true });
    return () => {
      watch.disconnect();
      removeEventListener("pointermove", onPointer);
      removeEventListener("pointerdown", onPointer);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="c-sight" ref={box}>
      <svg ref={svg} viewBox="0 0 508 504" aria-hidden="true">
        <g fill="#dfe4ef">{DOTS.map((d) => <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r="2.6" />)}</g>
        {DOTS.map((d, i) => <circle key={`${d.x}-${d.y}`} ref={(el) => { lit.current[i] = el; }} cx={d.x} cy={d.y} r={(d.r * seen(d, 0)).toFixed(2)} fill={d.c} />)}
      </svg>
      <Owl />
    </div>
  );
}
