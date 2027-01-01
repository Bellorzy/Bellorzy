import { SMALL, apart, ideaOf, stem } from "./text";

/** The part that learns. Two simple methods that catch each other's mistakes: logistic regression, and the closest example. No outside AI. */
export const SIZE = 4096;
export const PASSES = 12;
type Vec = { i: number[]; v: number[] };
export type Example = { topic: number; words: string[] };
export type Saved = { weights: Float32Array; bias: Float32Array };

const spot = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) ^ (h >>> 15)) & (SIZE - 1); };

export class Model {
  weights: Float32Array; bias: Float32Array; epoch = 0; right = 0;
  readonly known = new Set<string>();
  private readonly byLetter = new Map<string, string[]>();
  private readonly rare = new Map<string, number>();
  private readonly vecs: Vec[];
  private readonly lists: { n: number; v: number }[][];
  private order: number[];
  private seed = 7;

  constructor(readonly examples: Example[], readonly topics: number, readonly other: number) {
    this.weights = new Float32Array(topics * SIZE); this.bias = new Float32Array(topics);
    const inHow = new Map<string, Set<number>>();
    for (const e of examples) for (const w of e.words) { this.known.add(w); const s = stem(w); (inHow.get(s) ?? inHow.set(s, new Set()).get(s)!).add(e.topic); }
    for (const w of this.known) (this.byLetter.get(w[0]) ?? this.byLetter.set(w[0], []).get(w[0])!).push(w);
    // A word used in few topics says more than a word used everywhere.
    for (const [s, set] of inHow) this.rare.set(s, Math.log(1 + topics / set.size) / Math.log(1 + topics));
    this.vecs = examples.map((e) => this.vector(e.words));
    this.lists = Array.from({ length: SIZE }, () => []);
    this.vecs.forEach((x, n) => x.i.forEach((i, k) => this.lists[i].push({ n, v: x.v[k] })));
    this.order = examples.map((_, n) => n);
  }

  /** Words, word pairs, shared ideas and pieces of words, as one list of numbers of length 1. */
  vector(words: string[]): Vec {
    const got = new Map<number, number>(), add = (s: string, v: number) => { const i = spot(s); got.set(i, (got.get(i) ?? 0) + v); };
    const st = words.map(stem), seen = new Set<string>();
    st.forEach((w, n) => {
      const r = this.rare.get(w) ?? 1, small = SMALL.has(words[n]);
      if (!seen.has(w)) {
        seen.add(w);
        add(w, (small ? 0.35 : 1.25) * (0.35 + r));
        const idea = ideaOf(w);
        if (idea && !seen.has(idea)) { seen.add(idea); add(idea, 0.75); }
        if (!small && w.length > 3 && w[0] !== "@") { const p = `<${w}>`; for (let i = 0; i + 4 <= p.length; i++) add(`#${p.slice(i, i + 4)}`, 0.28); }
      }
      if (n) add(`${st[n - 1]} ${w}`, 0.6);
      if (n > 1 && SMALL.has(words[n - 1])) add(`${st[n - 2]}_${w}`, 0.4);
    });
    if (st.length) add(`^${st[0]}`, 0.4);
    let len = 0; for (const v of got.values()) len += v * v; len = Math.sqrt(len) || 1;
    return { i: [...got.keys()], v: [...got.values()].map((v) => v / len) };
  }

  /** Weights are kept word by word, each with one number per topic, because reading them in a row is several times faster. */
  private odds(x: Vec, out: Float32Array, heat = 1) {
    const K = this.topics, w = this.weights;
    out.set(this.bias);
    for (let n = 0; n < x.i.length; n++) { const at = x.i[n] * K, v = x.v[n]; for (let k = 0; k < K; k++) out[k] += w[at + k] * v; }
    let top = -1e9, sum = 0;
    for (let k = 0; k < K; k++) { out[k] *= heat; if (out[k] > top) top = out[k]; }
    for (let k = 0; k < K; k++) sum += out[k] = Math.exp(out[k] - top);
    for (let k = 0; k < K; k++) out[k] /= sum;
    return out;
  }

  /** One pass over every example. */
  learn() {
    for (let i = this.order.length - 1; i > 0; i--) { this.seed = (this.seed * 16807) % 2147483647; const j = this.seed % (i + 1); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; }
    const rate = 3.2 / (1 + this.epoch * 0.12), keep = 1 - rate * 2e-6 * this.examples.length, p = new Float32Array(this.topics);
    for (let i = 0; i < this.weights.length; i++) this.weights[i] *= keep;
    let right = 0;
    for (const n of this.order) {
      const x = this.vecs[n], t = this.examples[n].topic;
      this.odds(x, p);
      let best = 0; for (let k = 1; k < this.topics; k++) if (p[k] > p[best]) best = k;
      if (best === t) right++;
      const K = this.topics, w = this.weights;
      for (let k = 0; k < K; k++) { const g = (k === t ? 1 : 0) - p[k]; p[k] = Math.abs(g) < 0.002 ? 0 : rate * g; this.bias[k] += p[k] * 0.05; }
      for (let m = 0; m < x.i.length; m++) { const at = x.i[m] * K, v = x.v[m]; for (let k = 0; k < K; k++) w[at + k] += p[k] * v; }
    }
    this.epoch++; this.right = right / this.examples.length;
  }
  /** What it thinks of each example right now. Used to move the stars. */
  thoughts(pick: number[], groupOf: number[], groups: number): Float32Array {
    const out = new Float32Array(pick.length * groups), p = new Float32Array(this.topics);
    pick.forEach((n, row) => { this.odds(this.vecs[n], p); for (let k = 0; k < this.topics; k++) out[row * groups + groupOf[k]] += p[k]; });
    return out;
  }
  save(): Saved { return { weights: this.weights, bias: this.bias }; }
  load(s: Saved) { this.weights = s.weights; this.bias = s.bias; this.epoch = PASSES; }

  /** Nearest known word for a misspelt one. Words it knows are never changed, so "host" stays "host" and "not" stays "not". */
  mend(w: string): string {
    if (w.length < 4 || w[0] === "@" || this.known.has(w) || this.rare.has(stem(w)) || SMALL.has(w) || /\d/.test(w)) return w;
    const max = w.length > 7 ? 2 : 1;
    let best = w, far = max + 1;
    for (const k of this.byLetter.get(w[0]) ?? []) {
      if (k.length < 4) continue;
      const d = apart(w, k, max);
      if (d < far || (d === far && d <= max && k.length > best.length)) { far = d; best = k; }
    }
    // A one-letter change in a short word is often a different word, not a mistake.
    return far <= max && !(w.length < 5 && far > 0 && best.length === w.length) ? best : w;
  }
  /** Is this a word it has met? */
  has = (w: string) => this.known.has(w) || this.rare.has(stem(w));

  /** How well each topic fits: a mix of the learned odds and the closest example. */
  rank(words: string[]): { score: Float32Array; close: number } {
    const x = this.vector(words), p = this.odds(x, new Float32Array(this.topics), 1.1), sim = new Float32Array(this.examples.length), near = new Float32Array(this.topics);
    for (let n = 0; n < x.i.length; n++) for (const e of this.lists[x.i[n]]) sim[e.n] += e.v * x.v[n];
    for (let n = 0; n < sim.length; n++) { const t = this.examples[n].topic; if (sim[n] > near[t]) near[t] = sim[n]; }
    let close = 0;
    for (let k = 0; k < this.topics; k++) if (near[k] > close) close = near[k];
    const score = new Float32Array(this.topics);
    for (let k = 0; k < this.topics; k++) score[k] = 0.62 * p[k] + 0.38 * near[k];
    return { score, close };
  }
}
