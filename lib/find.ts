/** One thing people can find: title, one line about it, address, category and extra words that are not shown. */
export type Entry = { t: string; d: string; h: string; c: string; k?: string };
const plain = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9\u0900-\u097f]+/g, " ").trim();
const SMALL = new Set("a an the of to in on for and or is are do does i my me we you your how what where who when can with at about".split(" "));

/** How many letters are wrong, missing, extra or swapped. Stops counting at `most`. */
function slips(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let two: number[] = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    for (let j = 1; j <= b.length; j++) {
      now[j] = Math.min(last[j] + 1, now[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) now[j] = Math.min(now[j], two[j - 2] + 1);
    }
    two = last; last = now;
  }
  return last[b.length];
}
/** The closest word we know, for a word with a typing mistake in it. Short words are left alone, because too many look alike. */
function repair(w: string, known: Set<string>): string {
  const most = w.length >= 8 ? 2 : w.length >= 5 ? 1 : 0;
  if (!most) return w;
  let best = w, least = most + 1;
  for (const k of known) if (k.length > 3) { const n = slips(w, k, most); if (n < least) { least = n; best = k; } }
  return best;
}

/** A page with the exact name first, then pages close to it, then questions. If nothing fits, typing mistakes are forgiven. */
export function find(all: Entry[], question: string, most = 8): Entry[] {
  const hits = look(all, question, most);
  if (hits.length) return hits;
  const known = new Set(all.flatMap((e) => plain(`${e.t} ${e.k ?? ""}`).split(" ")));
  const again = plain(question).split(" ").map((w) => (known.has(w) || SMALL.has(w) ? w : repair(w, known))).join(" ");
  return again === plain(question) ? [] : look(all, again, most);
}

/** Every word must be found somewhere. A hit in the title counts most, and the start of a word counts more than its middle. */
function look(all: Entry[], question: string, most: number): Entry[] {
  const words = plain(question).split(" ").filter(Boolean), asked = words.filter((w) => !SMALL.has(w));
  const use = asked.length ? asked : words;
  if (!use.length) return [];
  const score = (text: string, w: string, worth: number) => { const at = ` ${text}`; return at.includes(` ${w}`) ? (` ${text} `.includes(` ${w} `) ? worth * 1.5 : worth) : w.length > 3 && at.includes(w) ? worth * 0.4 : 0; };
  const one = (s: string) => s.replace(/\b(\w{4,})s\b/g, "$1"), whole = one(use.join(" ")), joined = use.join("");
  const found = all.map((e) => {
    const t = plain(e.t), k = plain(`${e.k ?? ""} ${e.c}`), d = plain(e.d);
    // "hackathon" is the page called Hackathons, and "code orbit" is CodeOrbit.
    const exact = t === use.join(" ") || one(t) === whole || t.replace(/ /g, "") === joined;
    let sum = exact ? 20 : 0;
    for (const w of use) {
      // "workshops" also finds "workshop".
      const s = Math.max(...[w, w.length > 4 ? w.replace(/s$/, "") : w].map((x) => score(t, x, 6) + score(k, x, 3) + score(d, x, 1.5)));
      if (!s && !exact) return { e, sum: 0 };
      sum += s;
    }
    return { e, sum };
  }).filter((x) => x.sum > 0).sort((a, b) => Number(a.e.c === "Question") - Number(b.e.c === "Question") || b.sum - a.sum);
  const top = Math.max(...found.map((x) => x.sum));
  // A page that only mentions the word in passing is noise next to a page that is about it.
  const seen = new Set<string>();
  return found.filter((x) => x.sum >= top * 0.08 && !seen.has(x.e.h + x.e.t) && seen.add(x.e.h + x.e.t)).slice(0, most).map((x) => x.e);
}
