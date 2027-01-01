/** The owl thinks here, away from the page, so learning never makes scrolling or typing slow. Nothing in this file uses the network. */
import { Brain, type Memory, type Thought } from "./engine/brain";
import { PASSES } from "./engine/model";
import type { Names } from "./engine/names";
import { type Taught, bookOf } from "./book";
import { keep, recall } from "./keep";
import { GROUPS, GROUP_OF } from "./knowledge/topics";

const ENGINE = "2";
export type ToOwl = { do: "start"; names: Names; taught: Taught[]; fresh?: boolean; stars: number; still: boolean } | { do: "ask"; id: number; text: string; memory: Memory };
export type FromOwl =
  | { is: "stars"; group: number[]; topic: number[]; ids: string[]; lessons: number }
  | { is: "pass"; pass: number; of: number; right: number; odds: Float32Array; cached: boolean }
  | { is: "answer"; id: number; thought: Thought; ms: number };

let brain: Brain | null = null, turn = 0, version = "", groupOf: number[] = [], pick: number[] = [], hurry: (() => void) | null = null;
const groups = Object.keys(GROUPS).length + 1, say = (m: FromOwl, move: Transferable[] = []) => (self as unknown as Worker).postMessage(m, move);
const number = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const report = (b: Brain, cached: boolean) => { const odds = b.model.thoughts(pick, groupOf, groups); say({ is: "pass", pass: b.model.epoch, of: PASSES, right: b.model.right, odds, cached }, [odds.buffer]); };

async function start(m: Extract<ToOwl, { do: "start" }>) {
  const mine = ++turn, book = bookOf(m.names, m.taught), b = new Brain(book);
  brain = b; version = number(ENGINE + JSON.stringify([book.lessons, book.topics, m.names]));
  const list = Object.keys(GROUPS);
  groupOf = b.ids.map((id) => { const g = list.indexOf(GROUP_OF[id] ?? (/^t\d/.test(id) ? "bellorzy" : "")); return g < 0 ? groups - 1 : g; });
  // An even share of every topic, so small screens draw fewer stars.
  const each = Math.max(1, Math.ceil(b.examples.length / m.stars));
  pick = b.examples.map((_, n) => n).filter((n) => n % each === 0);
  say({ is: "stars", group: pick.map((n) => groupOf[b.examples[n].topic]), topic: pick.map((n) => b.examples[n].topic), ids: b.ids, lessons: b.examples.length });
  const old = m.fresh ? null : await recall(version);
  if (mine !== turn) return;
  if (old && old.weights.length === b.model.weights.length) { if (!b.ready) b.load(old); return report(b, true); }
  while (!b.ready) {
    b.learn();
    if (!m.still || b.ready) report(b, false);
    // A short rest after each pass, so people can watch it happen. A question ends the rest at once.
    if (!b.ready && !m.still) await new Promise<void>((ok) => { const t = setTimeout(ok, 45); hurry = () => { clearTimeout(t); ok(); }; });
    if (mine !== turn) return;
  }
  hurry = null;
  void keep(version, b.save());
}
self.onmessage = ({ data }: MessageEvent<ToOwl>) => {
  if (data.do === "start") return void start(data);
  if (!brain) return;
  const from = performance.now();
  // Asked early: finish learning now, then answer.
  if (!brain.ready) { brain.learnAll(); report(brain, false); hurry?.(); }
  const thought = brain.think(data.text, data.memory);
  say({ is: "answer", id: data.id, thought, ms: performance.now() - from });
};
