"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Go from "./Go";
import Owl, { owlLook } from "./Owl";
import { type OwlClient, wakeOwl } from "@/lib/owl/client";
import type { Memory } from "@/lib/owl/engine/brain";
import type { Names } from "@/lib/owl/engine/names";
import type { Taught } from "@/lib/owl/book";
import { type Answer, type Asked, GROUP_OF, type OwlFacts, answerTo, questionOf } from "@/lib/owl/knowledge/answers";
import { EXAM } from "@/lib/owl/knowledge/results";
import { GROUPS, type Group, LABELS } from "@/lib/owl/knowledge/topics";

const COLORS = ["#1fa2ff", "#7d97ff", "#ff7a47", "#ffffff"];
const TRY = ["Who started Bellorzy and when?", "I can’t code. Can I join?", "What is CodeOrbit?", "Agla hackathon kab hai?"];
const KEYS = Object.keys(GROUPS) as Group[];
type Spot = { x: number; y: number };
type Said =
  | { is: "answer"; q: string; parts: { title: string; a: Answer }[]; next: string[]; typed: boolean }
  | { is: "choose"; q: string; choices: Asked[] }
  | { is: "unsure"; q: string; choices: Asked[]; hindi: boolean }
  | { is: "group"; q: string; topics: string[] }
  | { is: "how"; q: string };
/** People in the questions are found by first name, in lower case. */
const idOf = (name: string) => name.split(" ")[0].toLowerCase();

/**
 * Ask the Owl. Every star is an example question it learned from, and the 13 constellations are the things it knows about: a map, not a picture of a brain.
 * It learns in a worker (lib/owl), once per browser. What a visitor types is an orange star that flies to the topics the owl found in it.
 */
export default function AskOwl({ facts, taught }: { facts: Omit<OwlFacts, "team"> & { team: Omit<OwlFacts["team"][number], "id">[] }; taught: Taught[] }) {
  const f = useMemo<OwlFacts>(() => ({ ...facts, team: facts.team.map((m) => ({ ...m, id: idOf(m.name) })) }), [facts]);
  const names = useMemo<Names>(() => ({ events: f.events.map(({ id, title }) => ({ id, title })), people: f.team.map(({ id, name, role }) => ({ id, name, role })) }), [f]);

  const sky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stars = useRef<(HTMLButtonElement | null)[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const owl = useRef<OwlClient | null>(null);
  const memory = useRef<Memory>({});
  const asked = useRef<string[]>([]);
  const lately = useRef<string[]>([]);
  const at = useRef(0);
  const turn = useRef(0);
  const stage = useRef<{ begin(fresh?: boolean): void; ready(): void; feel(heat: number[] | null): void; land(topics: string[]): void } | null>(null);
  const [state, setState] = useState({ pass: 0, of: 1, right: 0, cached: false, lessons: 0, started: false });
  const [said, setSaid] = useState<Said | null>(null);
  const [mood, setMood] = useState("");
  const [asleep, setAsleep] = useState(false);
  const [sent, setSent] = useState<"" | "no" | "yes" | "sending" | "sent" | "failed">("");
  const ready = state.pass >= state.of;

  useEffect(() => {
    const cv = canvas.current!, box = sky.current!, c = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, K = KEYS.length, other = K;
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    type Star = { u: number; v: number; a: number; r: number; s: number; g: number; t: number; x: number; y: number; gx: number; gy: number; glow: number };
    let all: Star[] = Array.from({ length: 260 }, () => ({ u: rnd(), v: rnd(), a: rnd() * 6.283, r: Math.sqrt(rnd()), s: 0.05 + rnd() * 0.07, g: other, t: -1, x: 0, y: 0, gx: 0, gy: 0, glow: 0.28 }));
    let ids: string[] = [], odds: Float32Array | null = null;
    const heat = new Float32Array(K), want = new Float32Array(K);
    let bright = new Map<number, number>();
    let home: Spot[] = [], W = 0, H = 0, small = false;
    let asks: (Spot & { to: Spot; on: number; t: number })[] = [], rings: (Spot & { r: number })[] = [];
    let frame = 0, visible = false, started = false, last = 0, timer = 0, blink = 0;

    /** A topic has its own place inside its constellation, so it is always found in the same spot. */
    const placeOf = (t: number): Spot => {
      const g = KEYS.indexOf(GROUP_OF[ids[t]] ?? "bellorzy"), mates = ids.filter((id) => GROUP_OF[id] === KEYS[g]), n = mates.indexOf(ids[t]);
      // Places fill a disc, like the seeds of a sunflower. More topics make a wider one.
      const many = Math.max(1, mates.length), a = n * 2.4 - 1.57, wide = Math.sqrt((n + 0.5) / many) * Math.min(1, Math.sqrt(many) / 3.4) * (small ? 17 : 46);
      return { x: home[g].x + Math.cos(a) * wide * 1.1, y: home[g].y + Math.sin(a) * wide * 0.62 };
    };
    const layout = () => {
      const r = box.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; small = W < 760;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = W / 2, cy = H - (small ? 40 : 62), inner = 5;
      home = KEYS.map((_, k) => {
        const inside = k % 2 === 1 && k < inner * 2 + 1, n = inside ? inner : K - inner, i = inside ? (k - 1) / 2 : k < inner * 2 + 1 ? k / 2 : inner + 1 + (k - inner * 2 - 1);
        const a = (-1 + (2 * i) / (n - 1)) * (inside ? (W < 1000 && !small ? 1.02 : 1.2) : small ? 1.42 : 1.33), rx = inside ? 0.27 : small ? 0.43 : W < 1000 ? 0.415 : 0.425, ry = inside ? 0.52 : 0.87;
        return { x: cx + Math.sin(a) * rx * W, y: cy - Math.cos(a) * ry * (H - (small ? 40 : 62)) + (small ? 4 : 2) };
      });
      cv.closest<HTMLElement>(".o-ask")!.style.setProperty("--sky-top", `${box.offsetTop}px`);
      home.forEach((h, k) => { stars.current[k]?.style.setProperty("--x", `${h.x}px`); stars.current[k]?.style.setProperty("--y", `${h.y + 50}px`); });
      aim();
    };
    /** Each star goes where the owl thinks its question belongs. Questions it should not answer stay loose in the sky. */
    const aim = () => {
      const spots = ids.map((id, t) => (GROUP_OF[id] || /^t\d/.test(id) ? placeOf(t) : null));
      all.forEach((s, n) => {
        const lx = s.u * W, ly = s.v * H;
        if (!odds || s.t < 0) { s.gx = lx; s.gy = ly; s.glow = 0.28; return; }
        const row = n * (K + 1), loose = odds[row + other];
        let x = loose * lx, y = loose * ly;
        for (let k = 0; k < K; k++) { const p = odds[row + k]; if (p > 0.004) { x += p * home[k].x; y += p * home[k].y; } }
        const mine = spots[s.t], sure = odds[row + s.g], wide = (small ? 9 : 19) * s.r;
        if (mine && s.g < K) { x += (mine.x - home[s.g].x) * sure; y += (mine.y - home[s.g].y) * sure; }
        s.gx = x + Math.cos(s.a) * wide * (1 - loose); s.gy = y + Math.sin(s.a) * wide * 0.8 * (1 - loose);
        s.glow = s.g === other ? 0.14 : 0.16 + 0.5 * sure;
      });
    };

    const draw = (ms: number) => {
      frame = 0;
      if (!visible) return;
      const dt = Math.min(3, last ? (ms - last) / 16.7 : 1); last = ms;
      const calm = ms - timer > 20000; // stop drifting when nobody is using it
      let moving = false, focus = 0;
      c.clearRect(0, 0, W, H);
      heat.forEach((h, k) => {
        const n = still ? want[k] : h + (want[k] - h) * 0.14 * dt;
        if (Math.abs(n - h) > 0.002) { moving = true; stars.current[k]?.style.setProperty("--heat", n.toFixed(3)); }
        heat[k] = n; focus = Math.max(focus, n);
      });
      box.parentElement!.style.setProperty("--focus", focus.toFixed(2));
      for (const s of all) {
        const e = still ? 1 : Math.min(1, s.s * dt);
        s.x += (s.gx - s.x) * e; s.y += (s.gy - s.y) * e;
        if (Math.abs(s.gx - s.x) + Math.abs(s.gy - s.y) > 0.6) moving = true;
        const h = s.g < K ? heat[s.g] : 0, own = (bright.get(s.t) ?? 0) * h, x = s.x + (calm || still ? 0 : Math.sin(ms / 1400 + s.a * 3) * 1.6), y = s.y + (calm || still ? 0 : Math.cos(ms / 1700 + s.a * 5) * 1.6);
        c.globalAlpha = Math.min(1, s.glow * (1 - 0.62 * focus * (1 - h)) + h * 0.12 + own * 0.6); c.fillStyle = own > 0.3 ? "#ffb08f" : s.g === other ? "#9fb0dd" : COLORS[s.g % 4];
        c.beginPath(); c.arc(x, y, (s.g === other ? 1 : small ? 1.1 : 1.55) + own * 1.1, 0, 6.283); c.fill();
      }
      for (const q of asks) {
        const e = still ? 1 : 0.11 * dt;
        q.x += (q.to.x - q.x) * e; q.y += (q.to.y - q.y) * e; q.on += (1 - q.on) * (still ? 1 : 0.15);
        if (Math.hypot(q.to.x - q.x, q.to.y - q.y) > 0.5 || q.on < 0.98) moving = true;
        if (q.t >= 0) { c.strokeStyle = "#ff7a47"; c.lineWidth = 0.7; c.globalAlpha = 0.28 * q.on; let n = 0; c.beginPath(); for (const s of all) if (s.t === q.t && n++ < 14) { c.moveTo(q.x, q.y); c.lineTo(s.x, s.y); } c.stroke(); }
        else for (let k = 0; k < K; k++) if (heat[k] > 0.08) { c.globalAlpha = heat[k] * 0.7 * q.on; c.strokeStyle = "#ff7a47"; c.lineWidth = 0.6 + heat[k] * 2; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(home[k].x, home[k].y); c.stroke(); }
        for (const [r, a] of [[20, 0.1], [12, 0.2], [6, 1]]) { c.globalAlpha = a * q.on; c.fillStyle = "#ff7a47"; c.beginPath(); c.arc(q.x, q.y, r, 0, 6.283); c.fill(); }
      }
      // Two topics in one question: a line between them.
      if (asks.length > 1) { c.globalAlpha = 0.5 * asks[0].on; c.strokeStyle = "#ff7a47"; c.lineWidth = 1.5; c.setLineDash([2, 7]); c.lineCap = "round"; c.beginPath(); asks.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); c.setLineDash([]); }
      if (asks[0] && moving) { const b = cv.getBoundingClientRect(); owlLook(b.left + asks[0].x, b.top + asks[0].y); }
      rings = rings.filter((g) => { g.r += (still ? 200 : 3) * dt; if (g.r > 90) return false; moving = true; c.globalAlpha = Math.max(0, 1 - g.r / 90); c.strokeStyle = "#ff7a47"; c.lineWidth = 2; c.beginPath(); c.arc(g.x, g.y, g.r, 0, 6.283); c.stroke(); return true; });
      c.globalAlpha = 1;
      if (moving || (!calm && !still)) frame = requestAnimationFrame(draw); else last = 0;
    };
    const wake = () => { timer = performance.now(); if (!frame && visible) frame = requestAnimationFrame(draw); };

    const client = (owl.current = wakeOwl((m) => {
      if (m.is === "stars") {
        ids = m.ids; odds = null;
        const was = all;
        all = m.group.map((g, n) => ({ ...(was[n] ?? { u: rnd(), v: rnd(), a: rnd() * 6.283, r: Math.sqrt(rnd()), s: 0.05 + rnd() * 0.07, x: 0, y: 0, gx: 0, gy: 0, glow: 0.28 }), g, t: m.topic[n] }));
        all.forEach((s, n) => { if (!was[n]) { s.x = s.u * W; s.y = s.v * H; } });
        setState((s) => ({ ...s, pass: 0, right: 0, lessons: m.lessons, started: true }));
      } else { odds = m.odds; setState((s) => ({ ...s, pass: m.pass, of: m.of, right: m.right, cached: m.cached })); }
      aim(); wake();
    }));
    const begin = (fresh = false) => { started = true; asks = []; want.fill(0); client.start(names, taught, small ? 700 : 1800, still, fresh); wake(); };
    const spread = (h: number[]) => { want.fill(0); bright = new Map(); h.forEach((v, t) => { const k = KEYS.indexOf(GROUP_OF[ids[t]]); if (k >= 0) { want[k] = Math.max(want[k], v); bright.set(t, v); } }); };
    stage.current = {
      begin,
      ready: () => { if (!started) begin(); },
      /** Someone is typing. Show what the owl thinks so far. */
      feel(h) {
        if (!h) { asks = []; want.fill(0); return wake(); }
        spread(h);
        let x = 0, y = 0, sum = 0;
        for (let k = 0; k < K; k++) { const p = want[k] ** 2.4; x += p * home[k].x; y += p * home[k].y; sum += p; }
        asks = [{ ...(asks[0] ?? { x: W / 2, y: H + 20, on: 0 }), t: -1, to: sum > 0.02 ? { x: x / sum, y: y / sum } : { x: W / 2, y: H * 0.3 } }];
        wake();
      },
      /** The answer uses these topics. Light them, and let the rest go quiet. */
      land(list) {
        want.fill(0); bright = new Map();
        const found = list.map((id) => ids.indexOf(id)).filter((t) => t >= 0 && (GROUP_OF[ids[t]] || /^t\d/.test(ids[t])));
        const from = asks[0] ?? { x: W / 2, y: H + 20, on: 0 };
        asks = found.map((t, i) => ({ x: asks[i]?.x ?? from.x, y: asks[i]?.y ?? from.y, on: from.on, t, to: placeOf(t) }));
        found.forEach((t) => { want[Math.max(0, KEYS.indexOf(GROUP_OF[ids[t]] ?? "bellorzy"))] = 1; bright.set(t, 1); rings.push({ ...placeOf(t), r: 4 }); });
        if (!found.length) list.forEach((g) => { const k = KEYS.indexOf(g as Group); if (k >= 0) { want[k] = 1; ids.forEach((id, t) => { if (GROUP_OF[id] === g) bright.set(t, 0.5); }); } });
        wake();
      },
    };

    layout(); all.forEach((s) => { s.x = s.gx; s.y = s.gy; });
    const size = new ResizeObserver(() => { layout(); wake(); });
    size.observe(box);
    const watch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; box.parentElement!.classList.toggle("is-away", !visible); if (!visible) return; if (!started && e.intersectionRatio > 0.3) begin(); wake(); }, { threshold: [0, 0.35] });
    watch.observe(box);
    // A blink now and then, only while someone can see it.
    const nap = () => { blink = window.setTimeout(() => { if (visible && !document.hidden) { setAsleep(true); setTimeout(() => setAsleep(false), 130); } nap(); }, 4200 + Math.random() * 5200); };
    if (!still) nap();
    return () => { size.disconnect(); watch.disconnect(); cancelAnimationFrame(frame); clearTimeout(blink); client.stop(); };
  }, [names, taught]);

  const feelings = (m: string) => { setMood(m); setTimeout(() => setMood((now) => (now === m ? "" : now)), 900); };
  const show = (s: Said, topics: string[], m: string) => {
    setSent(""); setSaid(s); feelings(m); stage.current!.land(topics);
    if (m === "is-unsure" && !matchMedia("(prefers-reduced-motion: reduce)").matches) { setAsleep(true); setTimeout(() => setAsleep(false), 260); }
    lately.current = [...topics, ...lately.current].slice(0, 6);
  };
  const size = { lessons: state.lessons, topics: Object.keys(LABELS).length + taught.filter((t) => !t.topic).length };
  /** One answer, or a few when the question had a few. */
  const reply = (q: string, list: Asked[], lang: "en" | "hinglish" | "hi", typed: boolean) => {
    const parts = list.map((p) => ({ title: label(p), a: answerTo(p, f, taught, size, lang) }));
    parts.slice(0, -1).forEach((p) => { p.a.say = p.a.say.slice(0, 1); });
    parts.slice(1).forEach((p) => { p.a.say = [p.a.say[0].replace(/^(Yes|Haan)[.,] (.)/, (_, _y, first: string) => first.toUpperCase()), ...p.a.say.slice(1)]; });
    const next = Array.from(new Set(parts.flatMap((p) => p.a.next ?? []))).filter((t) => !list.some((p) => p.topic === t) && !lately.current.includes(t)).slice(0, 3);
    show({ is: "answer", q, parts, next, typed }, list.map((p) => p.topic), "is-glad");
  };
  const label = (p: Asked) => {
    const e = f.events.find((x) => x.id === p.event)?.title, who = f.team.find((m) => m.id === p.person)?.name;
    if (e) return { event_when: `When was ${e}?`, event_where: `Where was ${e}?`, event_role: `Did you organise ${e}?` }[p.topic] ?? `What was ${e}?`;
    return who ? `Who is ${who}?` : questionOf(p.topic, taught);
  };
  const clear = () => { turn.current++; memory.current = {}; lately.current = []; setSaid(null); stage.current!.feel(null); input.current?.focus({ preventScroll: true }); };
  const ask = async (raw: string) => {
    const q = raw.trim().replace(/\s+/g, " ").slice(0, 140), mine = ++turn.current;
    if (!q) return;
    if (asked.current.at(-1) !== q) asked.current.push(q);
    at.current = asked.current.length;
    if (/^(clear|reset|start over)$/i.test(q)) return clear();
    stage.current!.ready();
    const { thought: t } = await owl.current!.ask(q, memory.current);
    if (mine !== turn.current) return;
    memory.current = t.memory;
    if (t.level === "sure") return reply(q, t.parts, t.lang, true);
    if (t.level === "maybe") return show({ is: "choose", q, choices: t.choices }, t.choices.map((c) => c.topic), "is-asking");
    show({ is: "unsure", q, choices: t.choices, hindi: t.lang !== "en" }, [], "is-unsure");
  };
  /** A button under an answer. It already knows its topic, so there is nothing to guess. */
  const pick = (p: Asked, text = label(p)) => { turn.current++; memory.current = { ...(p.event ? { event: p.event } : p.person ? { person: p.person } : {}), topic: p.topic }; void owl.current!.ask(text).then(({ thought }) => { if (thought.parts[0]?.topic === p.topic) memory.current = thought.memory; }); reply(text, [p], "en", false); };
  const open = (g: Group) => { turn.current++; show({ is: "group", q: GROUPS[g], topics: Object.keys(LABELS).filter((t) => GROUP_OF[t] === g && !["event_about", "event_when", "event_where", "event_role", "person", "role"].includes(t)) }, [g], "is-glad"); };
  const typing = useRef(0);
  const feel = (text: string) => {
    clearTimeout(typing.current);
    stage.current!.ready();
    if (!text.trim()) return stage.current!.feel(null);
    typing.current = window.setTimeout(async () => { const mine = turn.current, { thought } = await owl.current!.ask(text, memory.current); if (mine === turn.current && input.current?.value) stage.current!.feel(thought.heat); }, 90);
  };
  /** Up and down bring back earlier questions. */
  const recall = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    at.current = Math.max(0, Math.min(asked.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1)));
    e.currentTarget.value = asked.current[at.current] ?? "";
    feel(e.currentTarget.value);
  };
  const send = async (question: string) => {
    setSent("sending");
    const ok = await fetch("/api/owl", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) }).then((r) => r.ok, () => false);
    setSent(ok ? "sent" : "failed");
  };

  const n = state.lessons.toLocaleString("en-IN");
  const links = said?.is === "answer" ? said.parts.flatMap((p) => p.a.go ?? []).filter((g, i, list) => list.findIndex((x) => x.href === g.href) === i).slice(0, 3) : said?.is === "unsure" ? [{ text: "Contact the team", href: answerTo({ topic: "contact" }, f, taught, size).go![0].href }] : [];
  const pics = said?.is === "answer" ? said.parts.find((p) => p.a.pics?.length)?.a : undefined;
  const more = said?.is === "answer" ? said.parts.flatMap((p) => p.a.more ?? []) : [];
  const consent = (q: string) => (
    <p className="o-send">
      {sent === "sending" ? "Sending…" : sent === "sent" ? <span role="status">Sent. The team will read it and teach me.</span> : sent === "failed" ? <span role="status">That didn’t go through. Please try again later.</span> : <>Send “{q}” to the team, so they can teach me? Only these words are sent. <button type="button" onClick={() => send(q)}>Send it</button></>}
    </p>
  );
  return (
    <div className={`o-ask ${mood}`}>
      <div className="o-top">
        <h2>Ask the Owl</h2>
        <p>
          {ready ? <>It learned from {n} example questions. <button type="button" onClick={() => { turn.current++; show({ is: "how", q: "How I learn" }, ["owl_work"], "is-glad"); }}>How it learns</button></>
            : state.pass ? <>Learning from {n} example questions. It gets {Math.round(state.right * 100)}% of them right so far.</>
            : state.started ? <>Loading what I know.</> : <>Each star is a question it learns from.</>}
        </p>
      </div>
      <div className="o-sky" ref={sky}>
        <canvas ref={canvas} aria-hidden="true" />
        <Owl submark className="o-owl" asleep={asleep} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); clearTimeout(typing.current); void ask(input.current!.value); input.current!.value = ""; }}>
        <input ref={input} onKeyDown={recall} onInput={(e) => feel(e.currentTarget.value)} aria-label="Ask the owl" placeholder="Ask in your own words" maxLength={140} enterKeyHint="send" autoComplete="off" />
        <button>Ask</button>
      </form>
      <div className={`o-stars${ready ? " is-ready" : ""}`} role="group" aria-label="Things the owl knows about">
        {KEYS.map((g, i) => <button key={g} ref={(el) => { stars.current[i] = el; }} type="button" onClick={() => open(g)}>{GROUPS[g]}</button>)}
      </div>
      <div className="o-said" aria-live="polite">
        {!said && <div className="o-try"><p>Try one</p>{TRY.map((t) => <button key={t} type="button" onClick={() => void ask(t)}>{t}</button>)}</div>}
        {said && (
          <div className="o-answer" key={said.q + turn.current}>
            <p className="o-q">{said.q}</p>
            {pics?.pics && (
              <ul className={pics.faces ? "o-faces" : "o-shots"}>
                {pics.pics.map((p) => <li key={p.src}>{p.href ? <Go href={p.href}><img src={p.src} alt={p.name} width={320} height={180} /></Go> : p.src.startsWith("/") ? <Image src={p.src} alt={p.name} title={p.name} width={128} height={128} style={{ objectPosition: p.at }} /> : <img src={p.src} alt={p.name} width={128} height={128} />}</li>)}
              </ul>
            )}
            {said.is === "answer" && said.parts.map((p, i) => <div key={p.title} className={said.parts.length > 1 ? "o-part is-many" : "o-part"} style={{ animationDelay: `${i * 0.15}s` }}>{p.a.say.filter(Boolean).map((s) => <p key={s} className="o-line">{s}</p>)}</div>)}
            {more.length > 0 && <details className="o-more"><summary>Learn more</summary>{more.map((m) => <p key={m}>{m}</p>)}</details>}
            {said.is === "answer" && said.parts[0].a.options && <div className="o-near">{said.parts[0].a.options.map(([text, topic]) => <button key={text} type="button" onClick={() => pick({ topic }, text)}>{text}</button>)}</div>}
            {said.is === "choose" && <><p className="o-line">Which one do you mean?</p><div className="o-near">{said.choices.map((p) => <button key={p.topic} type="button" onClick={() => pick(p)}>{label(p)}</button>)}</div></>}
            {said.is === "unsure" && <><p className="o-line">{said.hindi ? "Yeh mujhe abhi nahi pata." : "I’m not sure about that yet."}</p><p className="o-line">{said.hindi ? "Bellorzy ke bare mein poocho: log, events, projects ya services." : "I can help with Bellorzy: our people, events, projects and services."}</p>{said.choices.length > 0 && <div className="o-near"><span>Close to</span>{said.choices.map((p) => <button key={p.topic} type="button" onClick={() => pick(p)}>{label(p)}</button>)}</div>}</>}
            {said.is === "group" && <div className="o-near">{said.topics.map((t) => <button key={t} type="button" onClick={() => pick({ topic: t })}>{LABELS[t]}</button>)}</div>}
            {said.is === "how" && (
              <ul className="o-how">
                <li><b>What it learns from</b>{n} example questions about {size.topics} topics, in English, Hindi and Hinglish.</li>
                <li><b>Where it learns</b>On your device. {state.cached ? "It learned on an earlier visit, so this time it only loaded what it knew." : "It did that just now, and your browser keeps the result for next time."}</li>
                <li><b>How it answers</b>It finds the topics closest to your question, then shows the answer saved for them. It never writes its own.</li>
                <li><b>How good it is</b>It got {EXAM.right}% right the first time it took a test of {EXAM.questions} questions. That test was made together with the owl, so real questions may be harder.</li>
                <li><b>When it isn’t sure</b>It asks you, or says so. It turned down {EXAM.outside}% of the test questions that were not about Bellorzy.</li>
                <li><b>Your questions</b>They stay on your device, unless you press the button to send one to the team.</li>
                <li><b>The stars</b>Each star is an example question, near others about the same subject. It is a map of what it knows, not a picture of how it thinks.</li>
              </ul>
            )}
            {links.length > 0 && <p className="o-go">{links.map((g) => (g.href.startsWith("/") ? <Go key={g.href} href={g.href}>{g.text}</Go> : <a key={g.href} href={g.href} {...(g.href.startsWith("https:") && { target: "_blank", rel: "noreferrer" })}>{g.text}</a>))}</p>}
            {said.is === "answer" && said.next.length > 0 && <div className="o-near is-next">{said.next.map((t) => <button key={t} type="button" onClick={() => pick({ topic: t })}>{questionOf(t, taught)}</button>)}</div>}
            {said.is === "unsure" && said.q.length > 2 && consent(said.q)}
            <p className="o-end">
              {said.is === "answer" && said.typed && (sent === "yes" ? <span role="status">Thank you.</span> : sent ? null : <>Was this helpful? <button type="button" onClick={() => setSent("yes")}>Yes</button><button type="button" onClick={() => setSent("no")}>No</button></>)}
              {said.is === "how" && <button type="button" onClick={() => { clear(); stage.current!.begin(true); }}>Watch it learn again</button>}
              <button type="button" onClick={clear}>Start over</button>
            </p>
            {said.is === "answer" && said.typed && sent && sent !== "yes" && consent(said.q)}
          </div>
        )}
      </div>
    </div>
  );
}
