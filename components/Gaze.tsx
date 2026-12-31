"use client";

import { useEffect, useRef, useState } from "react";

/** What people say, and what we see in it. Both end on the word that matters. */
const PAIRS = [
  [["Others see", "a student."], ["We see", "a builder."]],
  [["Others see", "a question."], ["We see", "a project."]],
  [["Others see", "a mistake."], ["We see", "a lesson."]],
] as const;

/** While the eyes rest on the last word, the start of the line changes too, so it always reads true: "Others see a student" or "We see a builder". */
const Line = ({ of, also }: { of: readonly [string, string]; also?: string }) => <><span className="gaze-lead"><b>{of[0]}</b>{also && <i>{also}</i>}</span> <span>{of[1]}</span></>;

/** The world that is only visible through the owl's eyes. The middle stays empty for the words. */
function Unseen() {
  return (
    <svg viewBox="0 0 1440 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" strokeWidth="8" strokeLinecap="round"><path stroke="#b4c4ff" d="M-20 130H420" /><path stroke="#5cc4ff" d="M60 130c50 0 40-66 92-66h120c52 0 44 66 96 66" /></g>
      {[[60, 130, "#b4c4ff"], [152, 64, "#5cc4ff"], [272, 64, "#5cc4ff"], [368, 130, "#b4c4ff"]].map(([x, y, c]) => <circle key={`${x}${y}`} cx={x} cy={y} r="14" fill="#2b55ff" stroke={c as string} strokeWidth="8" />)}
      <g transform="translate(560 34)"><rect width="250" height="160" rx="12" fill="#0a1230" /><rect x="18" y="40" width="88" height="100" rx="8" fill="#5cc4ff" /><rect x="122" y="42" width="106" height="16" rx="8" fill="#fff" /><rect x="122" y="70" width="84" height="10" rx="5" fill="#b4c4ff" /><rect x="122" y="90" width="96" height="10" rx="5" fill="#b4c4ff" /><rect x="122" y="116" width="60" height="22" rx="11" fill="#ff7a47" /></g>
      <g fill="none" stroke="#0a1230" strokeWidth="6"><ellipse cx="1150" cy="118" rx="180" ry="56" transform="rotate(-14 1150 118)" /><ellipse cx="1150" cy="118" rx="112" ry="34" stroke="#5cc4ff" transform="rotate(-14 1150 118)" /></g><circle cx="1150" cy="118" r="24" fill="#fff" /><circle cx="990" cy="140" r="13" fill="#ff7a47" /><circle cx="1250" cy="78" r="10" fill="#5cc4ff" />
      <g transform="translate(120 452)"><rect y="66" width="76" height="76" rx="9" fill="#0a1230" /><rect x="86" y="66" width="76" height="76" rx="9" fill="#5cc4ff" /><rect x="46" y="-20" width="76" height="76" rx="9" fill="#ff7a47" transform="rotate(12 84 18)" /></g>
      <g transform="translate(520 470)" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M46 0L0 46l46 46" /><path d="M154 0l46 46-46 46" /><path d="M118-10L82 102" stroke="#ff7a47" /></g>
      <path d="M840 588C850 500 910 440 1050 410c6 100-60 176-190 172z" fill="#5cc4ff" /><path d="M840 588c34-60 90-104 150-130" stroke="#0a1230" strokeWidth="7" fill="none" />
      <g fill="#ff7a47"><circle cx="1240" cy="500" r="11" /><circle cx="1290" cy="460" r="11" /><circle cx="1340" cy="500" r="11" /></g><g fill="#5cc4ff"><circle cx="1265" cy="540" r="11" /><circle cx="1315" cy="540" r="11" /><circle cx="1290" cy="580" r="11" /></g>
    </svg>
  );
}

/**
 * Bellorzy's signature: an ordinary sentence, and the owl whose eyes show what is behind it.
 * The owl follows a mouse or finger, tilts its head as it moves, and blinks to change the sentence. Left alone, it reads the line once and settles on the last word.
 */
export default function Gaze() {
  const [pair, setPair] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const hidden = useRef<HTMLSpanElement>(null);
  const blink = useRef(() => {});
  const settle = useRef(() => {});

  useEffect(() => { settle.current(); }, [pair]);

  useEffect(() => {
    const el = stage.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const at = { x: 0, y: 0, tilt: 0, open: 1 };
    let to = { x: 0, y: 0 }, lid = 1, frame = 0, last = 0, reading = 0, held = false, swap = false;

    const paint = () => {
      const r = Math.max(76, Math.min(136, el.clientWidth * 0.092));
      const c = Math.cos(at.tilt), s = Math.sin(at.tilt), d = r * 0.86;
      const set = (k: string, v: number) => el.style.setProperty(k, `${v.toFixed(1)}px`);
      set("--x1", at.x - d * c); set("--y1", at.y - d * s); set("--x2", at.x + d * c); set("--y2", at.y + d * s);
      set("--x", at.x); set("--y", at.y); set("--r", r); set("--ry", Math.max(0.5, r * at.open));
      el.style.setProperty("--tilt", `${at.tilt.toFixed(4)}rad`);
      el.style.setProperty("--open", Math.max(0.02, at.open).toFixed(3));
      const h = home();
      el.classList.toggle("is-seeing", Math.abs(at.x - h.x) < r * 0.8 && Math.abs(at.y - h.y) < r * 0.6);
    };
    // Put the hidden last word exactly behind the visible one.
    const align = () => {
      const mid = (p: HTMLElement) => { const w = p.lastElementChild!.getBoundingClientRect(); return w.left + w.width / 2; };
      hidden.current!.style.transform = "";
      hidden.current!.style.transform = `translateX(${(mid(word.current!) - mid(hidden.current!)).toFixed(1)}px)`;
    };
    const home = () => {
      const w = word.current!.lastElementChild!.getBoundingClientRect(), b = el.getBoundingClientRect();
      return { x: w.left - b.left + w.width / 2, y: w.top - b.top + w.height * 0.52 };
    };
    const tick = (now: number) => {
      const dt = Math.min(3, last ? (now - last) / 16.7 : 1);
      last = now;
      if (reading) {
        // Read the line from its first letter to its last word.
        const t = Math.min(1, (now - reading) / 2600), e = t * t * (3 - 2 * t), h = home(), b = word.current!.getBoundingClientRect(), box = el.getBoundingClientRect();
        const from = { x: b.left - box.left + 40, y: b.top - box.top + word.current!.firstElementChild!.getBoundingClientRect().height * 0.52 };
        to = { x: from.x + (h.x - from.x) * e, y: from.y + (h.y - from.y) * e };
        if (t === 1) reading = 0;
      }
      const k = still.matches ? 1 : 1 - 0.86 ** dt, dx = (to.x - at.x) * k;
      at.x += dx; at.y += (to.y - at.y) * k;
      const lean = still.matches ? 0 : Math.max(-0.2, Math.min(0.2, dx * 0.011));
      at.tilt += (lean - at.tilt) * (1 - 0.88 ** dt);
      at.open += (lid - at.open) * (still.matches ? 1 : 1 - 0.7 ** dt);
      if (lid === 0 && at.open < 0.05) { lid = 1; if (swap) { swap = false; setPair((p) => (p + 1) % PAIRS.length); } }
      paint();
      const moving = reading || Math.hypot(to.x - at.x, to.y - at.y) > 0.3 || Math.abs(at.tilt) > 0.002 || Math.abs(lid - at.open) > 0.01;
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

    blink.current = () => { lid = 0; swap = true; wake(); };
    settle.current = () => { align(); if (!held && !reading) { to = home(); wake(); } };
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); held = true; reading = 0; to = { x: e.clientX - b.left, y: e.clientY - b.top }; wake(); };
    const leave = () => { held = false; settle.current(); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);
    const size = new ResizeObserver(() => { align(); if (!held && !reading) { to = home(); Object.assign(at, to); } paint(); });
    size.observe(el);
    const start = window.setTimeout(() => { if (!held && !still.matches) { reading = performance.now(); wake(); } }, 700);
    document.fonts?.ready.then(() => { align(); if (!held && !reading) { Object.assign(at, (to = home())); paint(); } });
    el.classList.add("is-ready");

    return () => { cancelAnimationFrame(frame); clearTimeout(start); size.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); el.removeEventListener("pointercancel", leave); };
  }, []);

  const [seen, unseen] = PAIRS[pair];
  return (
    <div className="gaze-box">
      <div className="gaze" ref={stage} onClick={() => blink.current()}>
        <h1 className="gaze-say" aria-label={PAIRS.map(([a, b]) => `${a.join(" ")} ${b.join(" ")}`).join(" ")}><span className="gaze-line" ref={word} aria-hidden="true"><Line of={seen} also={unseen[0]} /></span></h1>
        <svg className="gaze-owl" viewBox="-240 -210 480 360" aria-hidden="true"><path fill="#0a1230" d="M-232-198C-165-132-72-120 0-116C72-120 165-132 232-198C236-132 218-92 216-20C214 92 112 138 0 138C-112 138-214 92-216-20C-218-92-236-132-232-198Z" /></svg>
        <div className="gaze-unseen" aria-hidden="true"><Unseen /><div className="gaze-say"><span className="gaze-line" ref={hidden}><Line of={unseen} /></span></div></div>
        <svg className="gaze-owl is-top" viewBox="-240 -210 480 360" aria-hidden="true">
          <path className="gaze-lids" d="M0-51A100 100 0 1 1 0 51A100 100 0 1 1 0-51Z" fill="none" stroke="#fff" strokeWidth="9" />
          <path d="M-23 66C-13 52 13 52 23 66C21 90 10 108 0 118C-10 108-21 90-23 66Z" fill="#ff7a47" />
        </svg>
      </div>
      <button type="button" className="gaze-blink" onClick={() => blink.current()}>Blink</button>
    </div>
  );
}
