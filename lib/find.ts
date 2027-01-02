/** One thing people can find: title, one line about it, address, category and extra words that are not shown. */
export type Entry = { t: string; d: string; h: string; c: string; k?: string };
const plain = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9\u0900-\u097f]+/g, " ").trim();
const SMALL = new Set("a an the of to in on for and or is are do does i my me we you your how what where who when can with at about".split(" "));

/** Every word must be found somewhere. A hit in the title counts most, and the start of a word counts more than its middle. */
export function find(all: Entry[], question: string, most = 8): Entry[] {
  const words = plain(question).split(" ").filter(Boolean), asked = words.filter((w) => !SMALL.has(w));
  const use = asked.length ? asked : words;
  if (!use.length) return [];
  const score = (text: string, w: string, worth: number) => { const at = ` ${text}`; return at.includes(` ${w}`) ? (` ${text} `.includes(` ${w} `) ? worth * 1.5 : worth) : w.length > 3 && at.includes(w) ? worth * 0.4 : 0; };
  return all.map((e) => {
    const t = plain(e.t), k = plain(`${e.k ?? ""} ${e.c}`), d = plain(e.d);
    let sum = t === use.join(" ") ? 10 : 0;
    for (const w of use) {
      // "workshops" also finds "workshop".
      const s = Math.max(...[w, w.length > 4 ? w.replace(/s$/, "") : w].map((x) => score(t, x, 6) + score(k, x, 3) + score(d, x, 1.5)));
      if (!s) return { e, sum: 0 };
      sum += s;
    }
    return { e, sum };
  }).filter((x) => x.sum > 0).sort((a, b) => b.sum - a.sum).slice(0, most).map((x) => x.e);
}
