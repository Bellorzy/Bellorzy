import type { Book } from "./engine/brain";
import type { Names } from "./engine/names";
import { LESSONS } from "./knowledge/lessons";
import { LABELS, STRANGERS, TOPICS } from "./knowledge/topics";

/** What the team taught in the portal. With `topic` it is more ways to ask; otherwise a new answer. */
export type Taught = { id: number; topic: string | null; label: string; asks: string[]; answer: string; link: string | null };

const parse = (text: string) => text.trim().split("\n").map((l) => { const i = l.indexOf(":"); return { topic: l.slice(0, i), asks: l.slice(i + 1).split("|").map((a) => a.trim()).filter(Boolean) }; });
export const builtIn = parse(LESSONS);

/** Everything the engine needs to know about Bellorzy, in one place. */
export function bookOf(names: Names, taught: Taught[]): Book {
  const own = taught.filter((t) => !t.topic);
  return {
    topics: [...TOPICS, ...own.map((t) => ({ id: `t${t.id}`, noun: t.label.toLowerCase() }))],
    lessons: [...builtIn, ...taught.map((t) => ({ topic: t.topic && LABELS[t.topic] ? t.topic : `t${t.id}`, asks: t.topic ? t.asks : [t.label, ...t.asks] }))],
    names, strangers: STRANGERS, other: "other",
  };
}
