"use client";

import { useEffect, useRef } from "react";
import { owl, submarkArt } from "./owl-paths";

const EYES = [
  { x: 265, y: 214, d: owl.eyeLeft },
  { x: 378, y: 214, d: owl.eyeRight },
];
export const owlLook = (x: number, y: number) => dispatchEvent(new CustomEvent("owl-look", { detail: [x, y] }));

const REACH_X = 17;
const REACH_Y = 13;

/**
 * The owl. Its pupils follow the mouse, a finger, or whatever has keyboard focus.
 * Other code can point them somewhere with `owlLook(x, y)`. `lamps` adds round eyes, for when the rest of it is dark. `asleep` closes them.
 * `submark` draws the brand's submark instead of the whole owl: the head, looking over the name.
 */
export default function Owl({ className, lamps, asleep, submark }: { className?: string; lamps?: boolean; asleep?: boolean; submark?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const pupils = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    let target: { x: number; y: number } | null = null;
    let frame = 0;
    const now = EYES.map(() => ({ x: 0, y: 0 }));
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    const step = () => {
      frame = 0;
      const matrix = svg.current?.getScreenCTM();
      if (!target || !matrix) return;
      const p = new DOMPoint(target.x, target.y).matrixTransform(matrix.inverse());
      let moving = false;
      EYES.forEach((eye, i) => {
        const dx = p.x - eye.x;
        const dy = p.y - eye.y;
        const distance = Math.hypot(dx, dy) || 1;
        const pull = Math.min(1, distance / 90);
        const goal = { x: (dx / distance) * pull * REACH_X, y: (dy / distance) * pull * REACH_Y };
        const ease = still.matches ? 1 : 0.16;
        now[i].x += (goal.x - now[i].x) * ease;
        now[i].y += (goal.y - now[i].y) * ease;
        if (Math.hypot(goal.x - now[i].x, goal.y - now[i].y) > 0.05) moving = true;
        pupils.current[i]?.setAttribute("transform", `translate(${now[i].x.toFixed(2)} ${now[i].y.toFixed(2)})`);
      });
      if (moving) frame = requestAnimationFrame(step);
    };
    const look = (x: number, y: number) => {
      target = { x, y };
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onPointer = (e: PointerEvent) => look(e.clientX, e.clientY);
    const onLook = (e: Event) => { const [x, y] = (e as CustomEvent<[number, number]>).detail; look(x, y); };
    const onFocus = (e: FocusEvent) => {
      const el = e.target as Element;
      if (!el.matches?.(":focus-visible")) return;
      const box = el.getBoundingClientRect();
      look(box.left + box.width / 2, box.top + box.height / 2);
    };

    addEventListener("pointermove", onPointer, { passive: true });
    addEventListener("pointerdown", onPointer, { passive: true });
    addEventListener("focusin", onFocus);
    addEventListener("owl-look", onLook);
    return () => {
      removeEventListener("pointermove", onPointer);
      removeEventListener("pointerdown", onPointer);
      removeEventListener("focusin", onFocus);
      removeEventListener("owl-look", onLook);
      cancelAnimationFrame(frame);
    };
  }, []);

  const bird = (
    <>
      <path className="owl-base" fillRule="evenodd" d={submark ? submarkArt.face : owl.base} />
      <path className="owl-body" fillRule="evenodd" d={submark ? submarkArt.head : owl.body} />
      {!submark && <path className="owl-wing" fillRule="evenodd" d={owl.wing} />}
      {asleep && EYES.map((eye) => <path key={eye.d} className="owl-white" d={eye.d} />)}
      {asleep && EYES.map((eye) => <path key={eye.x} className="owl-shut" d={`M${eye.x - 32} ${eye.y + 2}q32 30 64 0`} />)}
      {!asleep && EYES.map((eye, i) => (
        <g key={eye.x} className={i ? "owl-socket is-right" : "owl-socket is-left"}>
          {lamps && <circle className="owl-lamp" cx={eye.x + 2} cy={eye.y + 2} r="42" />}
          {/* The white artwork has holes where the pupils sit. Fill them so the pupils can move. */}
          <path className="owl-white" d={eye.d} />
          <g ref={(el) => { pupils.current[i] = el; }}>
            <path className="owl-eye" fillRule="evenodd" d={eye.d} />
          </g>
        </g>
      ))}
      <path className="owl-beak" fillRule="evenodd" d={owl.beak} />
    </>
  );
  if (submark) return (
    <svg ref={svg} className={className} viewBox="146 84 339 268" aria-hidden="true">
      <clipPath id="owl-peek"><path d="M0 0H600V248.2H0z" /></clipPath>
      <g clipPath="url(#owl-peek)">{bird}</g>
      <g className="owl-name" fillRule="evenodd" transform="translate(146 262) scale(0.31) translate(-528 -148.2)"><path d={submarkArt.letters} /><path transform="translate(151 0)" d={submarkArt.last} /></g>
    </svg>
  );
  return <svg ref={svg} className={className} viewBox="140.7 84 321.5 369" aria-hidden="true">{bird}</svg>;
}
