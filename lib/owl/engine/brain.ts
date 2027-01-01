import { type Example, Model, PASSES, type Saved } from "./model";
import { type Found, type Names, findNames, holderOf } from "./names";
import { ASKING, type Lang, SMALL, stem, wordsOf } from "./text";

/** The engine knows nothing about Bellorzy. Everything it needs comes in this book, so it can be used for another site. */
export type Topic = {
  id: string;
  /** Only makes sense when the question names one of these. */
  needs?: "event" | "person" | "role";
  /** What "it" or "they" means after this topic was answered. */
  noun?: string;
  /** Topics in one group are likelier to follow each other. */
  group?: string;
  /** Too general to count when a closer topic of the same group came with it: "Can I join? I can't code" is about coding. */
  general?: boolean;
  /** Greetings and thanks: dropped when a real question comes with them. */
  aside?: boolean;
};
export type Book = { topics: Topic[]; lessons: { topic: string; asks: string[] }[]; names: Names; strangers: string[]; other: string };
export type Memory = { topic?: string; noun?: string; event?: string; person?: string };
export type Part = { topic: string; sure: number; event?: string; person?: string; role?: string };
export type Thought = { level: "sure" | "maybe" | "none"; parts: Part[]; choices: Part[]; lang: Lang; memory: Memory; heat: number[] };

/** Chosen on scripts/owl/practice.ts. Never on the exam. */
export const LIMITS: Record<"sure" | "lead" | "maybe" | "part", number> = { sure: 0.48, lead: 0.12, maybe: 0.32, part: 0.4 };

const SPLIT = /\s*(?:[?;.!,]+\s+|\s(?:and|also|plus|aur|but|lekin|और|then)\s)\s*/i;
/** "A or B" and "difference between A and B" are one question. */
const WHOLE = /\b(difference|different from|vs|versus|between|compare|fark|better)\b/i;
/** Words a new question can start with. "Visit us and teach Git" is one request; "visit us and how much is it" is two. */
const STARTS = new Set("what who when where why how which whom is are was were can could do does did will would should i we have has am tell give explain show may not name".split(" "));
const HE = new Set(["he", "she", "him", "his", "her"]), IT = new Set(["it", "its", "that", "this", "they", "them", "their", "there", "these", "those"]);

export class Brain {
  readonly model: Model;
  readonly ids: string[];
  readonly examples: Example[];
  private readonly strangers: Set<string>;
  constructor(readonly book: Book) {
    this.ids = book.topics.map((t) => t.id);
    const seen = new Set<string>();
    this.examples = [];
    for (const l of book.lessons) {
      const topic = this.ids.indexOf(l.topic);
      if (topic < 0) continue;
      for (const ask of l.asks) {
        const words = this.names(wordsOf(ask).words).words, id = words.join(" ");
        if (!words.length || seen.has(id)) continue;
        seen.add(id); this.examples.push({ topic, words });
      }
    }
    this.model = new Model(this.examples, this.ids.length, this.ids.indexOf(book.other));
    this.strangers = new Set(book.strangers);
  }
  private groupOf(id: string) { return this.book.topics.find((t) => t.id === id)?.group; }
  private names(words: string[]) { return findNames(words, this.book.names); }
  get ready() { return this.model.epoch >= PASSES; }
  learn() { this.model.learn(); }
  learnAll() { while (!this.ready) this.model.learn(); return this; }
  save = (): Saved => this.model.save();
  load(s: Saved) { this.model.load(s); return this; }

  private read(text: string) {
    const { words, lang } = wordsOf(text);
    const named = this.names(words);
    return { words: named.words.map((w) => this.model.mend(w)), found: named.found, lang };
  }

  /** Does it ask about someone or something that is not ours? "Who is the CEO of Microsoft" */
  private foreign(words: string[]) {
    if (words.some((w) => this.strangers.has(w))) return true;
    return words.some((w, i) => i > 0 && w.length > 2 && !this.model.has(w) && /^(of|found|founded|start|started|own|owns|does|invented|join)$/.test(words[i - 1] === "the" ? words[i - 2] ?? "" : words[i - 1]));
  }

  private rank(words: string[], found: Found, memory: Memory = {}) {
    const { score, close } = this.model.rank(words), { topics, other } = this.book;
    const real = words.filter((w) => !SMALL.has(w) && !ASKING.has(w)), odd = real.filter((w) => w[0] !== "@" && !this.model.has(w)).length;
    const group = memory.topic && real.length < 3 ? topics.find((t) => t.id === memory.topic)?.group : undefined;
    const trust = 1 - 0.55 * (real.length ? odd / real.length : 1) * (real.length ? 1 : 0);
    topics.forEach((t, k) => {
      if (t.id === other) return;
      if (t.needs && !words.includes(`@${t.needs}`)) score[k] = 0;
      else if (!t.needs && (found.event || words.includes("@event")) ) score[k] *= 0.75;
      if (group && t.group === group) score[k] *= 1.4;
      score[k] = Math.min(1, score[k] * trust);
    });
    return { score, close };
  }

  /** One question on its own. */
  private judge(words: string[], found: Found, memory: Memory): { list: Part[]; none: boolean } {
    if (!words.length || this.foreign(words)) return { list: [], none: true };
    const named = (use: Found, w: string[]) => {
      const { score } = this.rank(w, use, memory);
      const order = [...score.keys()].sort((a, b) => score[b] - score[a]).slice(0, 5);
      return order.map((k): Part => ({ topic: this.ids[k], sure: score[k], ...(this.book.topics[k].needs === "event" && { event: use.event }), ...(this.book.topics[k].needs === "person" && { person: use.person }), ...(this.book.topics[k].needs === "role" && { role: use.role }) }));
    };
    let list = named(found, words);
    const free = !found.event && !found.person && !found.role;
    const he = words.some((w) => HE.has(w)), it = words.some((w) => IT.has(w));
    const real = words.filter((w) => !SMALL.has(w) && !ASKING.has(w) && !IT.has(w) && !HE.has(w));
    const noun = he && memory.person ? "@person" : memory.event ? "@event" : memory.noun;
    // "What about Origin?" asks the last question again, about something else.
    if (!free && real.length <= 1 && /^(what about|and|how about)\b/.test(words.join(" ")) && memory.topic) {
      const t = this.book.topics.find((x) => x.id === memory.topic);
      if (t?.needs && found[t.needs]) return { list: [{ topic: t.id, sure: 0.9, [t.needs]: found[t.needs] }], none: false };
    }
    if (free && noun && (he || it || real.length <= 1)) {
      const say = noun.split(" ");
      const swapped = he || it ? words.flatMap((w) => (HE.has(w) || IT.has(w) ? say : [w])) : [...words.filter((w, i) => !(i === 0 && w === "and")), ...say];
      const again = named({ event: memory.event, person: memory.person }, swapped.filter((w, i) => w !== swapped[i - 1]));
      const was = list[0], now = again[0], known = was.sure >= LIMITS.sure && was.topic !== this.book.other;
      const sameAsBefore = now.topic === memory.topic && known && was.topic !== memory.topic;
      const pointed = he || it ? now.sure >= 0.33 && !sameAsBefore : (noun === "@event" && !!now.event && /^(when|where|who|what was|did|was|how long)\b/.test(words.join(" ").replace(/^and /, "")) && !words.includes("your") && !words.includes("next")) || (!known && now.sure >= LIMITS.maybe);
      if (pointed && now.topic !== this.book.other) list = again;
    }
    return { list: list.filter((p) => p.topic !== this.book.other || p === list[0]), none: list[0].topic === this.book.other };
  }

  private keep(memory: Memory, p: Part): Memory {
    const t = this.book.topics.find((x) => x.id === p.topic)!;
    const person = p.person ?? (p.role ? holderOf(p.role, this.book.names.people)?.id : p.topic === "founder" ? holderOf("chairman", this.book.names.people)?.id : undefined);
    if (p.event) return { topic: p.topic, event: p.event };
    if (person) return { topic: p.topic, person };
    return t.noun ? { topic: p.topic, noun: t.noun } : { ...memory, topic: p.topic };
  }

  think(text: string, before: Memory = {}): Thought {
    const { words, found, lang } = this.read(text);
    const heat = new Array<number>(this.ids.length).fill(0), none = (choices: Part[] = []): Thought => ({ level: "none", parts: [], choices, lang, memory: before, heat });
    const whole = this.judge(words, found, before);
    whole.list.forEach((p) => { heat[this.ids.indexOf(p.topic)] = p.sure; });
    const aside = (p: Part) => !!this.book.topics.find((t) => t.id === p.topic)!.aside;

    if (!WHOLE.test(text)) {
      const bits = text.split(SPLIT).map((b) => b.trim()).filter(Boolean);
      // "When and where was it": the first bit borrows the rest of the second.
      if (bits.length === 2 && /^(when|where|who|how|what|why)$/i.test(bits[0])) bits[0] = bits[1].replace(/^\S+/, bits[0]);
      if (bits.length > 1 && bits.length < 6) {
        let memory = before;
        const parts: Part[] = [];
        let bad = false;
        const sure = whole.list[0] && !whole.none && whole.list[0].sure >= 0.6;
        bits.forEach((b, n) => {
          const r = this.read(b);
          const one = this.judge(r.words, r.found, memory), top = one.list[0];
          if (n && sure && !STARTS.has(r.words[0]) && r.words.length < 4 && lang === "en" && (top?.topic !== whole.list[1]?.topic || this.groupOf(top.topic) === this.groupOf(whole.list[0].topic))) return;
          if (!top || one.none || top.sure < LIMITS.part) { if (one.none && r.words.length > 2) bad = true; return; }
          memory = this.keep(memory, top);
          if (!parts.some((p) => p.topic === top.topic && p.event === top.event && p.person === top.person && p.role === top.role)) parts.push(top);
        });
        const of = (p: Part) => this.book.topics.find((t) => t.id === p.topic)!;
        const asked = parts.filter((p) => !aside(p) && !(of(p).general && !words.includes("how") && parts.some((o) => o !== p && of(o).group === of(p).group)));
        if (asked.length > 1 || (asked.length === 1 && parts.length > 1 && !bad)) {
          asked.forEach((p) => { heat[this.ids.indexOf(p.topic)] = Math.max(0.8, p.sure); });
          return { level: "sure", parts: asked.slice(0, 3), choices: [], lang, memory, heat };
        }
      }
    }
    const [top, next] = whole.list;
    if (whole.none || !top) return none(whole.list.filter((p) => p.topic !== this.book.other && p.sure > 0.22).slice(0, 2));
    const lead = top.sure - (next?.sure ?? 0);
    if (top.sure >= LIMITS.sure && (lead >= LIMITS.lead || top.sure > 0.7) || (top.sure >= 0.4 && lead >= 0.18)) return { level: "sure", parts: [top], choices: [], lang, memory: this.keep(before, top), heat };
    const choices = whole.list.filter((p) => p.sure > top.sure * 0.45 && p.sure > 0.15 && !aside(p) && p.topic !== this.book.other).slice(0, 3);
    if (top.sure >= LIMITS.maybe && choices.length) return { level: "maybe", parts: [], choices, lang, memory: before, heat };
    return none(choices.slice(0, 2));
  }
}
export { stem };
