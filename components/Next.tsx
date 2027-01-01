"use client";

import { useEffect, useRef, useState } from "react";
import Go from "./Go";

const STEPS = [
  { name: "Community", when: "Running", text: "Workshops, hackathon teams and people to build with. Everyone starts here.", go: "Join the community", href: "/community" },
  { name: "Services", when: "Starting now", text: "We teach on campuses, and help organisers fill their hackathons.", go: "See our services", href: "/services" },
  { name: "Labs", when: "In progress", text: "Members build in the open. CodeOrbit is our first open-source project.", go: "Visit Labs", href: "/labs" },
  { name: "Products", when: "Next", text: "Tools of our own, for problems students really have. We have not picked the first one yet.", go: "Tell us what to build", href: "/join" },
];

const N = 96;
const INK = "#0a1230", AZURE = "#1fa2ff", BLUE = "#2b55ff", EMBER = "#ff7a47";
type Dot = { x: number; y: number; r: number; c: string };
const each = (n: number, f: (i: number) => Dot) => Array.from({ length: n }, (_, i) => f(i));
const ring = (n: number, cx: number, cy: number, rx: number, ry: number, r: number, c: string, turn = 0) =>
  each(n, (i) => { const a = turn + (i / n) * Math.PI * 2; return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, r, c }; });

/** The same 96 dots in four arrangements, on a 200 x 200 board centred on 0,0. */
const SHAPES: Dot[][] = [
  // A crowd
  each(N, (i) => { const a = i * 2.39996, d = 8.6 * Math.sqrt(i + 0.5); return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 3.1, c: i % 11 === 4 ? EMBER : i % 3 === 0 ? AZURE : i % 5 === 0 ? BLUE : INK }; }),
  // A class: one person teaching, rows of people around them
  [{ x: 0, y: 66, r: 9, c: EMBER }, ...[11, 15, 19, 23, 27].flatMap((n, row) => each(n, (i) => { const a = Math.PI * (1.06 + (0.88 * i) / (n - 1)), d = 46 + row * 21; return { x: Math.cos(a) * d * 0.76, y: 66 + Math.sin(a) * d, r: 3.1, c: row % 2 ? AZURE : INK }; }))],
  // Things in orbit around one project
  [{ x: 0, y: 0, r: 15, c: INK }, ...[[20, 38, 14, AZURE], [31, 64, 25, INK], [44, 90, 37, BLUE]].flatMap(([n, rx, ry, c], k) => ring(n as number, 0, 0, rx as number, ry as number, 2.8, c as string, k).map((d, i) => {
    const t = -0.42, big = i === 3 + k * 5;
    return { x: d.x * Math.cos(t) - d.y * Math.sin(t), y: d.x * Math.sin(t) + d.y * Math.cos(t), r: big ? 7 : d.r, c: big ? EMBER : d.c };
  }))],
  // The owl
  [
    { x: -38, y: 0, r: 15, c: INK }, { x: 38, y: 0, r: 15, c: INK }, { x: 0, y: 34, r: 7.5, c: EMBER },
    ...ring(28, -38, 0, 31, 31, 3, AZURE), ...ring(28, 38, 0, 31, 31, 3, AZURE),
    ...each(19, (i) => { const u = (i - 9) / 9; return { x: u * 82, y: -31 - 46 * Math.abs(u) ** 1.6, r: 3.6, c: INK }; }),
    ...each(18, (i) => { const a = Math.PI * (-0.09 + (1.18 * i) / 17); return { x: Math.cos(a) * 80, y: 2 + Math.sin(a) * 74, r: 3.6, c: INK }; }),
  ],
].map((s) => s.slice(0, N));

/** Where Bellorzy is going. Pick a step and the same dots become the next thing. They also move out of the way of a mouse or finger. */
export default function Next() {
  const [step, setStep] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const goal = useRef(0);
  const wake = useRef(() => {});
  const touched = useRef(false);

  useEffect(() => { goal.current = step; wake.current(); }, [step]);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const dots = SHAPES[0].map((d) => ({ ...d, vx: 0, vy: 0 }));
    let frame = 0, size = 0, last = 0;
    let hand: { x: number; y: number } | null = null;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const k = size / 212;
      for (const d of dots) { ctx.beginPath(); ctx.arc(size / 2 + d.x * k, size / 2 + d.y * k, d.r * k, 0, 7); ctx.fillStyle = d.c; ctx.fill(); }
    };
    const tick = (now: number) => {
      const dt = Math.min(2, last ? (now - last) / 16.7 : 1);
      last = now;
      let moving = false;
      const to = SHAPES[goal.current];
      dots.forEach((d, i) => {
        const g = to[i];
        if (still.matches) { Object.assign(d, g, { vx: 0, vy: 0 }); return; }
        let ax = (g.x - d.x) * 0.026, ay = (g.y - d.y) * 0.026;
        if (hand) {
          const dx = d.x - hand.x, dy = d.y - hand.y, far = Math.hypot(dx, dy) || 1;
          if (far < 30) { const push = (1 - far / 30) * 1.5; ax += (dx / far) * push; ay += (dy / far) * push; }
        }
        const drag = 0.84 ** dt;
        d.vx = (d.vx + ax * dt) * drag; d.vy = (d.vy + ay * dt) * drag;
        d.x += d.vx * dt; d.y += d.vy * dt; d.r += (g.r - d.r) * 0.1 * dt;
        // Colours change halfway through the trip.
        if (Math.hypot(g.x - d.x, g.y - d.y) < 34) d.c = g.c;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.01 || Math.abs(g.r - d.r) > 0.02) moving = true;
      });
      draw();
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    wake.current = () => { if (!frame) frame = requestAnimationFrame(tick); };

    const fit = new ResizeObserver(() => {
      size = el.clientWidth;
      const dpr = Math.min(3, devicePixelRatio || 1);
      el.width = el.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    fit.observe(el);
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(), k = b.width / 212; hand = { x: (e.clientX - b.left - b.width / 2) / k, y: (e.clientY - b.top - b.height / 2) / k }; wake.current(); };
    const leave = () => { hand = null; wake.current(); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);

    // The first time it comes into view it walks through the steps once. Choosing a step stops that.
    let timer = 0;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || still.matches) return;
      seen.disconnect();
      timer = window.setInterval(() => {
        if (touched.current || goal.current >= STEPS.length - 1) return clearInterval(timer);
        setStep(goal.current + 1);
      }, 2800);
    }, { threshold: 0.6 });
    seen.observe(el);

    return () => {
      cancelAnimationFrame(frame); clearInterval(timer); fit.disconnect(); seen.disconnect();
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); el.removeEventListener("pointercancel", leave);
    };
  }, []);

  const pick = (i: number) => { touched.current = true; setStep(i); };

  return (
    <div className="h-next">
      <canvas ref={canvas} aria-hidden="true" />
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.name} className={i === step ? "is-open" : ""}>
            <h3><button type="button" aria-expanded={i === step} aria-controls={`next-${i}`} onClick={() => pick(i)}>{s.name}<small>{s.when}</small></button></h3>
            <div id={`next-${i}`} className="h-next-more" inert={i !== step}>
              <div>
                <p>{s.text}</p>
                {s.href === "/join" ? <a className="h-go" href={s.href} target="_blank" rel="noreferrer">{s.go}</a> : <Go className="h-go" href={s.href}>{s.go}</Go>}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
