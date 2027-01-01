/**
 * The owl's brain: a small text classifier (logistic regression over words and letter groups).
 * It is trained from the example questions in owl-lessons.ts, and from what the team teaches it in the portal.
 * It runs in the visitor's browser in a moment: no outside AI, no key, and nothing typed leaves the page.
 */
export type Lesson = { id: string; asks: string[] };

const SIZE = 2048;
const STOP = new Set("a an the is are was do does did of to in on at for and or it its i me my we us our you your this that be can could would will there what which who how when where why have has with about from tell please any some get am s".split(" "));
/** Different words people use for one thing. */
const SAME: Record<string, string> = { college: "campus", university: "campus", school: "campus", colleges: "campus", founded: "start", created: "start", creator: "founder", started: "start", began: "start", begin: "start", established: "start", launched: "start", owner: "founder", owns: "founder", previous: "old", earlier: "old", former: "old", formerly: "old", guide: "mentor", guidance: "mentor", photos: "photo", pics: "photo", pictures: "photo", community: "group", application: "app", clg: "campus", uni: "campus", institute: "campus", cost: "free", price: "free", fee: "free", fees: "free", pay: "free", paid: "free", money: "free", mail: "email", blog: "article", blogs: "article", newbie: "beginner", noob: "beginner", fresher: "beginner", hi: "hello", hey: "hello", hii: "hello", namaste: "hello", hlo: "hello", helo: "hello", thx: "thanks", thank: "thanks", repo: "github", repository: "github", wanna: "want", u: "you", ur: "your", ai: "robot", bot: "robot", artificial: "robot", chatbot: "robot", running: "run", runs: "run", lead: "leader", leads: "leader", boss: "leader", speak: "talk", chat: "talk" };

export const clean = (raw: string) => raw.toLowerCase().replace(/[’']/g, "").replace(/git hub/g, "github").replace(/code orbit/g, "codeorbit").replace(/[^a-z0-9\u0900-\u097f ]+/g, " ").replace(/\s+/g, " ").trim();
const ASK = new Set(["who", "when", "where", "how", "why"]);
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) % SIZE; };
const stem = (w: string) => { const r = SAME[w] ?? w; return SAME[r.replace(/s$/, "")] ?? (r.length > 4 ? r.replace(/(ing|ed|es|s)$/, "") : r); };

/** How many letters apart two words are, up to 2. */
function apart(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length];
}

type Vec = [number[], number[]];
/** Words matter most. Question words count a little. Letter groups forgive spelling mistakes. */
function read(text: string): Vec {
  const words = clean(text).split(" ").filter(Boolean);
  const m = new Map<number, number>();
  const add = (k: string, v: number) => { const h = hash(k); m.set(h, (m.get(h) ?? 0) + v); };
  words.forEach((w, i) => {
    const s = stem(w), small = STOP.has(w);
    add(`w:${s}`, ASK.has(w) ? 0.8 : small ? 0.35 : 1.5);
    if (i) add(`p:${stem(words[i - 1])} ${s}`, 0.6);
    if (!small) { const p = `<${s}>`; for (let j = 0; j + 3 <= p.length; j++) add(`c:${p.slice(j, j + 3)}`, 0.45); }
  });
  const len = Math.hypot(...m.values()) || 1;
  return [[...m.keys()], [...m.values()].map((v) => v / len)];
}

export class Brain {
  readonly ids: string[];
  readonly samples: { text: string; topic: number }[];
  epoch = 0;
  private x: Vec[];
  private w: Float32Array[];
  private order: number[];
  private known = new Set<string>();
  private seed = 7;

  constructor(lessons: Lesson[]) {
    this.ids = lessons.map((l) => l.id);
    this.samples = lessons.flatMap((l, topic) => l.asks.map((text) => ({ text, topic })));
    this.x = this.samples.map((s) => read(s.text));
    this.w = lessons.map(() => new Float32Array(SIZE));
    this.order = this.samples.map((_, i) => i);
    for (const s of this.samples) for (const w of clean(s.text).split(" ")) if (!STOP.has(w)) this.known.add(stem(w));
  }
  private soft([k, v]: Vec) {
    const z = this.w.map((w) => { let s = 0; for (let i = 0; i < k.length; i++) s += w[k[i]] * v[i]; return s; });
    const top = Math.max(...z), e = z.map((a) => Math.exp(a - top)), sum = e.reduce((a, b) => a + b, 0);
    return e.map((a) => a / sum);
  }
  /** One pass over every example, in a new order each time. It starts with small steps, so the first passes are honest guesses. */
  learn() {
    const rate = 1.7 * Math.min(1, 0.004 * 1.55 ** this.epoch);
    for (let i = this.order.length - 1; i > 0; i--) { this.seed = (this.seed * 16807) % 2147483647; const j = this.seed % (i + 1); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; }
    for (const n of this.order) {
      const [k, v] = this.x[n], p = this.soft(this.x[n]);
      p.forEach((pc, c) => {
        const g = rate * ((c === this.samples[n].topic ? 1 : 0) - pc), w = this.w[c];
        if (Math.abs(g) > 0.0005) for (let i = 0; i < k.length; i++) w[k[i]] += g * v[i];
      });
    }
    this.epoch++;
  }
  /** What it thinks of each example right now. */
  thoughts() { return this.x.map((v) => this.soft(v)); }
  score() { let ok = 0; this.x.forEach((v, n) => { const p = this.soft(v); if (p.indexOf(Math.max(...p)) === this.samples[n].topic) ok++; }); return ok / this.x.length; }
  /** A word it has never met may just be misspelt: take the nearest word it knows. */
  private mend(w: string) {
    if (STOP.has(w) || this.known.has(stem(w)) || w.length < 5) return w;
    let best = w, gap = w.length > 7 ? 3 : 2;
    for (const k of this.known) { const d = Math.min(apart(w, k), apart(stem(w), k) + 0.5); if (d < gap && k[0] === w[0]) { gap = d; best = k; } }
    return best;
  }
  /** How likely each topic is for a question, and whether it has met any of its main words before. */
  think(text: string) {
    const words = clean(text).split(" ").filter(Boolean).map((w) => this.mend(w));
    const main = words.filter((w) => !STOP.has(w)).map(stem);
    const met = main.filter((w) => this.known.has(w)).length;
    return { odds: this.soft(read(words.join(" "))), met: main.length ? met / main.length : 1 };
  }
}
export const PASSES = 34;

/** The topic it would answer with, or null when it should say it does not know. `near` is what it was torn between. */
export function decide(brain: Brain, text: string) {
  const { odds, met } = brain.think(text);
  const order = odds.map((_, i) => i).sort((a, b) => odds[b] - odds[a]);
  const best = brain.ids[order[0]], sure = odds[order[0]];
  const near = order.slice(0, 4).filter((i) => odds[i] > 0.07).map((i) => brain.ids[i]).filter((id) => !["other", "hello", "thanks"].includes(id)).slice(0, 3);
  return { topic: best !== "other" && sure >= (met >= 0.99 ? 0.3 : met >= 0.5 ? 0.42 : 0.62) ? best : null, sure, odds, near };
}
