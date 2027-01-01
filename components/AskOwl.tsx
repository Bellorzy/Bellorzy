"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Go from "./Go";
import Owl, { owlLook } from "./Owl";
import { answerTo, type Answer, type OwlFacts } from "@/lib/owl-answers";
import { Brain, PASSES, clean, decide } from "@/lib/owl-brain";
import { LABELS, lessonsWith, type Taught } from "@/lib/owl-lessons";

const COLORS = ["#1fa2ff", "#7d97ff", "#ff7a47", "#ffffff"];
const TRY = ["Who started Bellorzy?", "I can’t code. Can I join?", "What is CodeOrbit?", "How do you work?"];
type Spot = { x: number; y: number };
type Said = { q: string; a: Answer; topic: string | null; near: string[] };

/**
 * Ask the Owl. Every example question is a star. When the section comes into view the owl is trained, for real, in the browser:
 * each pass moves every star towards what the model thinks it is about, so a cloud of dust turns into constellations.
 * What a visitor types becomes an orange star that flies to the topic the model thinks it belongs to.
 */
export default function AskOwl({ facts, taught }: { facts: Omit<OwlFacts, "lessons">; taught: Taught[] }) {
  const lessons = useMemo(() => lessonsWith(taught), [taught]);
  const names = useMemo(() => ({ ...LABELS, ...Object.fromEntries(taught.filter((t) => !t.topic).map((t) => [`t${t.id}`, t.label])) }), [taught]);
  const topics = lessons.map((l) => l.id);
  const total = lessons.reduce((n, l) => n + l.asks.length, 0);

  const sky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stars = useRef<(HTMLButtonElement | null)[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const asked = useRef<string[]>([]);
  const at = useRef(0);
  const stage = useRef<{ train(): void; feel(text: string): void; land(topic: string | null): void; brain(): Brain } | null>(null);
  const [trained, setTrained] = useState({ pass: 0, right: 0 });
  const [said, setSaid] = useState<Said | null>(null);
  const [mood, setMood] = useState("");
  const [sent, setSent] = useState("");

  useEffect(() => {
    const cv = canvas.current!, box = sky.current!, c = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let brain = new Brain(lessons);
    const N = brain.samples.length, K = lessons.length;
    const shown = lessons.map((_, i) => i).filter((i) => names[lessons[i].id as keyof typeof names]);
    const other = lessons.findIndex((l) => l.id === "other");
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const own = brain.samples.map(() => ({ u: rnd(), v: rnd(), a: rnd() * 6.283, r: Math.sqrt(rnd()), s: 0.05 + rnd() * 0.07 }));
    const spot: Spot[] = own.map(() => ({ x: 0, y: 0 })), goal: Spot[] = own.map(() => ({ x: 0, y: 0 }));
    const glow = new Float32Array(N).fill(0.25), heat = new Float32Array(K), want = new Float32Array(K);
    let home: Spot[] = [], W = 0, H = 0, small = false, thoughts: number[][] | null = null;
    let q: (Spot & { to: Spot; on: number }) | null = null, ring: (Spot & { r: number }) | null = null;
    let frame = 0, visible = false, started = false, last = 0, nextPass = 0, timer = 0;

    const layout = () => {
      const r = box.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; small = W < 760;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = W / 2, cy = H - (small ? 46 : 70), n = shown.length, one = Math.round(n * 0.17), two = Math.round(n * 0.33);
      const rings = [[0, one, 0.2, 0.47], [one, two, 0.33, 0.71], [one + two, n - one - two, 0.455, 0.94]];
      home = lessons.map(() => ({ x: cx, y: cy - H * 0.08 }));
      for (const [from, count, rx, ry] of rings) for (let i = 0; i < count; i++) {
        const a = (count < 2 ? 0 : -1 + (2 * i) / (count - 1)) * (small ? 1.43 : 1.36);
        home[shown[from + i]] = { x: cx + Math.sin(a) * rx * W, y: cy - Math.cos(a) * ry * (H - (small ? 46 : 70)) + (small ? 6 : 12) };
      }
      cv.closest<HTMLElement>(".o-ask")!.style.setProperty("--sky-top", `${box.offsetTop}px`);
      shown.forEach((i) => { stars.current[i]?.style.setProperty("--x", `${home[i].x}px`); stars.current[i]?.style.setProperty("--y", `${home[i].y + (small ? 0 : 40)}px`); });
      aim();
    };
    /** Where each star should be, from what the model thinks of it right now. Things it should not answer stay loose dust. */
    const aim = () => own.forEach((o, n) => {
      const loose = { x: o.u * W, y: o.v * H };
      if (!thoughts) { goal[n] = loose; glow[n] = 0.28; return; }
      const p = thoughts[n], wide = (small ? 14 : 25) * o.r + (small ? 3 : 4);
      let x = p[other] * loose.x, y = p[other] * loose.y;
      for (let k = 0; k < K; k++) if (k !== other) { x += p[k] * home[k].x; y += p[k] * home[k].y; }
      const know = 1 - p[other];
      goal[n] = { x: x + Math.cos(o.a) * wide * know, y: y + Math.sin(o.a) * wide * 0.8 * know };
      glow[n] = brain.samples[n].topic === other ? 0.16 : 0.2 + 0.65 * p[brain.samples[n].topic];
    });
    const pass = () => { brain.learn(); thoughts = brain.thoughts(); aim(); setTrained({ pass: brain.epoch, right: brain.score() }); };

    const draw = (ms: number) => {
      frame = 0;
      if (!visible) return;
      const dt = Math.min(3, last ? (ms - last) / 16.7 : 1); last = ms;
      if (started && brain.epoch < PASSES && ms > nextPass) { nextPass = ms + 110; pass(); timer = ms; }
      const calm = ms - timer > 20000; // stop drifting when nobody is using it
      let moving = brain.epoch < PASSES && started;
      c.clearRect(0, 0, W, H);

      heat.forEach((h, k) => {
        const n = still ? want[k] : h + (want[k] - h) * 0.14 * dt;
        if (Math.abs(n - h) > 0.002) { moving = true; stars.current[k]?.style.setProperty("--heat", n.toFixed(3)); }
        heat[k] = n;
      });
      own.forEach((o, n) => {
        const s = spot[n], g = goal[n], e = still ? 1 : Math.min(1, o.s * dt);
        s.x += (g.x - s.x) * e; s.y += (g.y - s.y) * e;
        if (Math.abs(g.x - s.x) + Math.abs(g.y - s.y) > 0.6) moving = true;
        const t = brain.samples[n].topic, h = t === other ? 0 : heat[t], x = s.x + (calm || still ? 0 : Math.sin(ms / 1400 + o.a * 3) * 1.6), y = s.y + (calm || still ? 0 : Math.cos(ms / 1700 + o.a * 5) * 1.6);
        if (h > 0.04 && brain.epoch >= PASSES) { c.globalAlpha = h * 0.35; c.strokeStyle = COLORS[t % 4]; c.lineWidth = 1; c.beginPath(); c.moveTo(home[t].x, home[t].y); c.lineTo(x, y); c.stroke(); }
        c.globalAlpha = Math.min(1, glow[n] + h * 0.5); c.fillStyle = t === other ? "#9fb0dd" : COLORS[t % 4];
        c.beginPath(); c.arc(x, y, (t === other ? 1.1 : small ? 1.3 : 2) + h * 1.6, 0, 6.283); c.fill();
      });
      if (q) {
        const e = still ? 1 : 0.11 * dt;
        q.x += (q.to.x - q.x) * e; q.y += (q.to.y - q.y) * e; q.on += (1 - q.on) * (still ? 1 : 0.15);
        if (Math.hypot(q.to.x - q.x, q.to.y - q.y) > 0.5 || q.on < 0.98) moving = true;
        for (const k of shown) if (heat[k] > 0.08) { c.globalAlpha = heat[k] * 0.75 * q.on; c.strokeStyle = "#ff7a47"; c.lineWidth = 0.6 + heat[k] * 2; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(home[k].x, home[k].y); c.stroke(); }
        for (const [r, a] of [[26, 0.1], [15, 0.2], [7, 1]]) { c.globalAlpha = a * q.on; c.fillStyle = "#ff7a47"; c.beginPath(); c.arc(q.x, q.y, r, 0, 6.283); c.fill(); }
        const b = cv.getBoundingClientRect(); owlLook(b.left + q.x, b.top + q.y);
      }
      if (ring) { ring.r += (still ? 200 : 3.4) * dt; c.globalAlpha = Math.max(0, 1 - ring.r / 120); c.strokeStyle = "#ff7a47"; c.lineWidth = 2; c.beginPath(); c.arc(ring.x, ring.y, ring.r, 0, 6.283); c.stroke(); if (ring.r > 120) ring = null; else moving = true; }
      c.globalAlpha = 1;
      if (moving || (!calm && !still)) frame = requestAnimationFrame(draw); else last = 0;
    };
    const wake = () => { timer = performance.now(); if (!frame && visible) frame = requestAnimationFrame(draw); };

    const begin = () => {
      brain = new Brain(lessons); thoughts = null; started = true; q = null; want.fill(0); nextPass = performance.now() + 500;
      aim();
      if (still) { while (brain.epoch < PASSES) brain.learn(); thoughts = brain.thoughts(); aim(); setTrained({ pass: PASSES, right: brain.score() }); }
      wake();
    };
    stage.current = {
      train: begin,
      /** Someone is typing. Show what the owl thinks so far. */
      feel(text) {
        if (!clean(text)) { q = null; want.fill(0); return wake(); }
        const { odds } = decide(brain, text);
        q ??= { x: W / 2, y: H + 20, to: { x: W / 2, y: H / 2 }, on: 0 };
        let x = 0, y = 0, sum = 0;
        for (const k of shown) { const p = odds[k] ** 2.4; x += p * home[k].x; y += p * home[k].y; sum += p; }
        q.to = sum > 0.02 ? { x: x / sum, y: y / sum } : { x: W / 2, y: H * 0.3 };
        want.set(odds.map((p, k) => (k === other ? 0 : p)));
        wake();
      },
      land(topic) {
        const k = topic ? lessons.findIndex((l) => l.id === topic) : -1;
        want.fill(0);
        if (k < 0) { q = null; return wake(); }
        want[k] = 1; q ??= { x: W / 2, y: H + 20, to: home[k], on: 0 }; q.to = home[k]; ring = { ...home[k], r: 4 };
        wake();
      },
      /** Finishes learning first, if someone asks very early. */
      brain: () => { while (brain.epoch < PASSES) pass(); started = true; return brain; },
    };

    layout(); own.forEach((_, n) => { spot[n] = { ...goal[n] }; });
    const size = new ResizeObserver(() => { layout(); wake(); });
    size.observe(box);
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) return; if (!started && e.intersectionRatio > 0.35) begin(); wake(); }, { threshold: [0, 0.4] });
    watch.observe(box);
    return () => { size.disconnect(); watch.disconnect(); cancelAnimationFrame(frame); };
  }, [lessons, names]);

  const show = (q: string, topic: string | null, near: string[]) => {
    setSent("");
    setSaid({ q, topic, near, a: topic ? answerTo(topic, { ...facts, lessons: total }, taught) : { say: ["I do not know that one yet."] } });
    setMood(topic ? "is-glad" : "is-unsure");
    setTimeout(() => setMood(""), 700);
    stage.current!.land(topic);
  };
  const ask = (raw: string) => {
    const q = raw.trim().replace(/\s+/g, " ");
    if (!q) return;
    if (asked.current.at(-1) !== q) asked.current.push(q);
    at.current = asked.current.length;
    const word = clean(q);
    if (word === "clear") { setSaid(null); return stage.current!.feel(""); }
    if (/^(help|commands|what can (i|you) (ask|do|answer))$/.test(word)) return show(q, "help", []);
    if (word === "hoot") return show(q, "thanks", []);
    const brain = stage.current!.brain();
    if (topics.includes(word) && word !== "other") return show(q, word, []);
    const { topic, near } = decide(brain, q);
    show(q, topic, near);
  };
  const pick = (id: string) => { stage.current!.brain(); show(names[id as keyof typeof names], id, []); };
  /** Up and down bring back earlier questions. */
  const recall = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    at.current = Math.max(0, Math.min(asked.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1)));
    e.currentTarget.value = asked.current[at.current] ?? "";
    stage.current!.feel(e.currentTarget.value);
  };
  const send = async (question: string) => {
    setSent("Sending…");
    const ok = await fetch("/api/owl", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) }).then((r) => r.ok, () => false);
    setSent(ok ? "Sent. The team will teach me." : "That did not go through. Please try again later.");
  };

  const ready = trained.pass >= PASSES;
  const a = said?.a;
  return (
    <div className={`o-ask ${mood}`}>
      <div className="o-top">
        <h2>Ask the Owl</h2>
        <p>{ready ? <>It just learned {total} questions, in your browser. <button type="button" onClick={() => { setSaid(null); setTrained({ pass: 0, right: 0 }); stage.current!.train(); }}>Watch again</button></> : trained.pass ? <>Learning {total} questions. {Math.round(trained.right * 100)}% right so far.</> : <>Every star is a question it will learn from.</>}</p>
      </div>
      <div className="o-sky" ref={sky}>
        <canvas ref={canvas} aria-hidden="true" />
        <Owl submark className="o-owl" />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(input.current!.value); input.current!.value = ""; }}>
        <input ref={input} onKeyDown={recall} onInput={(e) => stage.current!.feel(e.currentTarget.value)} aria-label="Ask the owl" placeholder="Ask in your own words" maxLength={140} enterKeyHint="send" autoComplete="off" />
        <button>Ask</button>
      </form>
      <div className={`o-stars${ready ? " is-ready" : ""}`} role="group" aria-label="Things the owl knows">
        {topics.map((id, i) => names[id as keyof typeof names] && <button key={id} ref={(el) => { stars.current[i] = el; }} type="button" onClick={() => pick(id)}>{names[id as keyof typeof names]}</button>)}
      </div>
      <div className="o-said" aria-live="polite">
        {!said && <div className="o-try"><p>Try one</p>{TRY.map((t) => <button key={t} type="button" onClick={() => ask(t)}>{t}</button>)}</div>}
        {said && a && (
          <div className="o-answer" key={said.q + asked.current.length}>
            <p className="o-q">{said.q}</p>
            {a.pics && a.pics.length > 0 && (
              <ul className={a.faces ? "o-faces" : "o-shots"}>
                {a.pics.map((p) => <li key={p.src}>{p.href ? <Go href={p.href}><img src={p.src} alt={p.name} width={320} height={180} /></Go> : p.src.startsWith("/") ? <Image src={p.src} alt={p.name} title={p.name} width={128} height={128} style={{ objectPosition: p.at }} /> : <img src={p.src} alt={p.name} width={128} height={128} />}</li>)}
              </ul>
            )}
            {a.say.map((s, i) => <p key={s} className="o-line" style={{ animationDelay: `${0.25 + i * 0.25}s` }}>{s}</p>)}
            {a.topics && <div className="o-near">{topics.filter((id) => names[id as keyof typeof names]).map((id) => <button key={id} type="button" onClick={() => pick(id)}>{names[id as keyof typeof names]}</button>)}</div>}
            {!said.topic && (
              <div className="o-near">
                {said.near.length > 0 && <span>Did you mean</span>}
                {said.near.map((id) => <button key={id} type="button" onClick={() => pick(id)}>{names[id as keyof typeof names]}</button>)}
                {sent ? <span role="status">{sent}</span> : <button type="button" className="is-send" onClick={() => send(said.q)}>Send my question to the team</button>}
              </div>
            )}
            {a.go && <p className="o-go">{a.go.map((g) => (g.href.startsWith("/") ? <Go key={g.href} href={g.href}>{g.text}</Go> : <a key={g.href} href={g.href} {...(g.href.startsWith("https:") && { target: "_blank", rel: "noreferrer" })}>{g.text}</a>))}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
