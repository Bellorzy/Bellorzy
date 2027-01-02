/** npm run owl:test (practice), npm run owl:exam (the locked exam). */
import { Brain, type Memory } from "../../lib/owl/engine/brain";
import { wordsOf } from "../../lib/owl/engine/text";
import { bookOf } from "../../lib/owl/book";
import { NAMES } from "./names";

const exam = process.argv.includes("exam"), all = process.argv.includes("-v");
const run = async () => {
  const X = exam ? await import("./exam") : null, P = exam ? null : await import("./practice");
  const sets: Record<string, string> = X ? { English: X.ENGLISH, Hinglish: X.HINGLISH, Hindi: X.HINDI, Typing_mistakes: X.TYPOS } : { Practice: P!.ASKED };
  const S = (X ?? P)!;
  let t = performance.now();
  const brain = new Brain(bookOf(NAMES, [])), built = performance.now() - t;
  t = performance.now(); brain.learnAll();
  const pc = (a: number, b: number) => `${a}/${b} ${((100 * a) / b).toFixed(1)}%`;
  console.log(`${brain.examples.length} lessons, ${brain.ids.length} topics, read in ${Math.round(built)} ms, learned in ${Math.round(performance.now() - t)} ms, right on its own lessons ${(brain.model.right * 100).toFixed(1)}%`);
  const lat: number[] = [], ask = (q: string, m?: Memory) => { const s = performance.now(), r = brain.think(q, m); lat.push(performance.now() - s); return r; };
  // Questions that later turned up in the practice set or the lessons no longer test anything. They are counted apart.
  const seen = new Set(exam ? (await import("./practice")).ASKED.trim().split("\n").flatMap((l) => l.slice(l.indexOf(":") + 1).split("|")).map((a) => wordsOf(a.trim()).words.join(" ")) : []);
  let freshR = 0, freshN = 0;
  const known = new Set(brain.book.lessons.flatMap((l) => l.asks).map((a) => wordsOf(a).words.join(" ")));
  let same = 0; const sayings: string[] = [];
  const tp: Record<string, number> = {}, fp: Record<string, number> = {}, fn: Record<string, number> = {};
  let R = 0, N = 0;
  for (const [name, set] of Object.entries(sets)) {
    let right = 0, offered = 0, wrong = 0, lost = 0, n = 0;
    for (const line of set.trim().split("\n")) {
      const i = line.indexOf(":"), want = line.slice(0, i);
      for (const q of line.slice(i + 1).split("|").map((s) => s.trim())) {
        n++; if (known.has(wordsOf(q).words.join(" "))) { same++; sayings.push(q); }
        const r = ask(q), got = r.parts.map((p) => p.topic), key = wordsOf(q).words.join(" "), fresh = !seen.has(key) && !known.has(key);
        if (fresh) freshN++;
        if (got.length === 1 && got[0] === want) { right++; if (fresh) freshR++; tp[want] = (tp[want] ?? 0) + 1; continue; }
        fn[want] = (fn[want] ?? 0) + 1; for (const g of got) fp[g] = (fp[g] ?? 0) + 1;
        if (r.level === "maybe" && r.choices.some((c) => c.topic === want)) offered++; else if (r.level === "sure") wrong++; else lost++;
        if (all) console.log(`  ${r.level} "${q}" want ${want}, got ${got.join("+") || "-"} [${r.choices.map((c) => `${c.topic} ${c.sure.toFixed(2)}`).join(", ")}]`);
      }
    }
    R += right; N += n;
    console.log(`${name}: right ${pc(right, n)}, asked back with the right choice ${offered}, wrong ${wrong}, did not know ${lost}`);
  }
  const ids = [...new Set([...Object.keys(tp), ...Object.keys(fn)])], f1 = ids.map((k) => (2 * (tp[k] ?? 0)) / (2 * (tp[k] ?? 0) + (fp[k] ?? 0) + (fn[k] ?? 0)));
  console.log(`Single questions: ${pc(R, N)}, macro F1 ${((100 * f1.reduce((a, b) => a + b, 0)) / f1.length).toFixed(1)}%`);
  if (exam) console.log(`Without the ones that repeat the practice set or a lesson: ${pc(freshR, freshN)}`);
  console.log(`Weakest topics: ${ids.map((k, i) => [k, f1[i]] as const).sort((a, b) => a[1] - b[1]).slice(0, 8).map(([k, v]) => `${k} ${Math.round(v * 100)}`).join(", ")}`);
  let both = 0, some = 0, m = 0;
  for (const line of S.SEVERAL.trim().split("\n")) { const i = line.indexOf(":"), want = line.slice(0, i).split("+"); for (const q of line.slice(i + 1).split("|").map((s) => s.trim())) { m++; const r = ask(q), got = r.parts.map((p) => p.topic); if (got.length === want.length && want.every((w) => got.includes(w))) both++; else { if (got.some((g) => want.includes(g))) some++; if (all) console.log(`  SEVERAL "${q}" want ${want}, got ${got} ${r.level} [${r.choices.map((c) => c.topic)}]`); } } }
  console.log(`Several at once: all found ${pc(both, m)}, some found ${some}`);
  const out = S.OUTSIDE.split("|").map((s) => s.trim()); let no = 0, unsure = 0;
  for (const q of out) { const r = ask(q); if (r.level === "none") no++; else { if (r.level === "maybe") unsure++; if (all) console.log(`  OUTSIDE ${r.level} "${q}" → ${[...r.parts, ...r.choices].map((c) => `${c.topic} ${c.sure.toFixed(2)}`)}`); } }
  console.log(`Outside its knowledge: turned down ${pc(no, out.length)}, asked back ${unsure}, answered wrongly ${out.length - no - unsure}`);
  let ok = 0, turns = 0;
  for (const talk of S.TALKS.trim().split("\n")) { let mem: Memory = {}; talk.split("|").forEach((p, k) => {
    const [q, want] = p.split(">").map((s) => s.trim()), [topic, thing] = want.split(":"); const r = ask(q, mem); mem = r.memory;
    const good = r.parts.some((x) => topic.split("/").includes(x.topic) || (topic === "person" && x.topic === "person")) && (!thing || r.parts.some((x) => [x.event, x.person, x.role].includes(thing)));
    if (k) { turns++; if (good) ok++; } if (!good && all) console.log(`  TALK ${k} "${q}" want ${want}, got ${r.level} ${r.parts.map((x) => `${x.topic}:${x.event ?? x.person ?? x.role ?? ""}`)} [${r.choices.map((c) => `${c.topic} ${c.sure.toFixed(2)}`)}]`); }); }
  console.log(`Follow-up questions: ${pc(ok, turns)}`);
  lat.sort((a, b) => a - b);
  console.log(`Speed: middle ${lat[lat.length >> 1].toFixed(2)} ms, slowest 5% ${lat[Math.floor(lat.length * 0.95)].toFixed(2)} ms, ${lat.length} questions`);
  console.log(`Same words as a lesson: ${same}${same ? ` (${sayings.join("; ")})` : ""}`);
};
run();
