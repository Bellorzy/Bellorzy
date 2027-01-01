/** Chooses LIMITS on the practice set. A wrong answer costs 3, not knowing costs 1, asking back with the right choice costs 0.4. */
import { Brain, LIMITS, type Memory } from "../../lib/owl/engine/brain"; import { bookOf } from "../../lib/owl/book"; import { NAMES } from "./names"; import * as P from "./practice";
const b = new Brain(bookOf(NAMES, [])).learnAll(); const rows: [number, string][] = [];
const one: [string, string[]][] = []; for (const [set] of [[P.ASKED], [P.SEVERAL]]) for (const l of set.trim().split("\n")) { const i = l.indexOf(":"); for (const q of l.slice(i + 1).split("|")) one.push([q.trim(), l.slice(0, i).split("+")]); }
const out = P.OUTSIDE.split("|").map((s) => s.trim());
for (const sure of [0.36, 0.4, 0.44, 0.48, 0.52]) for (const lead of [0.04, 0.08, 0.12]) for (const maybe of [0.24, 0.28, 0.32]) for (const part of [0.34, 0.4, 0.46]) {
  Object.assign(LIMITS, { sure, lead, maybe, part }); let c = 0;
  for (const [q, w] of one) { const r = b.think(q), g = r.parts.map((p) => p.topic); if (g.length === w.length && w.every((x) => g.includes(x))) continue; c += r.level === "sure" ? (g.some((x) => w.includes(x)) ? 1.5 : 3) : r.choices.some((x) => w.includes(x.topic)) ? 0.4 : 1; }
  for (const q of out) { const r = b.think(q); c += r.level === "sure" ? 3 : r.level === "maybe" ? 1 : 0; }
  for (const t of P.TALKS.trim().split("\n")) { let m: Memory = {}; for (const p of t.split("|")) { const [q, w] = p.split(">").map((s) => s.trim()); const r = b.think(q, m); m = r.memory; if (!r.parts.some((x) => w.split(":")[0].split("/").includes(x.topic))) c += 2; } }
  rows.push([c, JSON.stringify(LIMITS)]);
}
rows.sort((a, b) => a[0] - b[0]); console.log(rows.slice(0, 8).map((r) => r.join("  ")).join("\n"), "\nworst", rows.at(-1)!.join(" "));
