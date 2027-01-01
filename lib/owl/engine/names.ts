import { apart } from "./text";

/** Finds names in a question: events, people and titles. The lists come from the live site, so a new event is understood the day it is published. */
export type Names = { events: { id: string; title: string }[]; people: { id: string; name: string; role: string }[] };
export type Found = { event?: string; person?: string; role?: string };

const ROLES: [string, RegExp][] = [
  ["ceo", /\b(ceo|chief executive( officer)?)\b/], ["cto", /\b(cto|chief tech(nology|nical)( officer)?)\b/], ["coo", /\b(coo|chief operati(ng|ons)( officer)?)\b/],
  ["cfo", /\b(cfo|chief financ(e|ial)( officer)?)\b/], ["cso", /\b(cso|chief strategy( officer)?)\b/], ["cmo", /\b(cmo|chief management( officer)?)\b/],
  ["staff", /\bchief of staff\b/], ["chairman", /\b(executive )?chair(man|person|woman)?\b/], ["design", /\b(design lead|design head|head of design|lead designer)\b/],
];
/** "Who looks after design" asks about a title without saying it. */
const AREAS: [string, RegExp][] = [["design", /^design(s|er)?$/], ["cfo", /^(money|financ(e|es|ial)|accounts)$/], ["coo", /^operations?$/], ["cso", /^strategy$/], ["cmo", /^management$/], ["cto", /^(tech|technology|technical)$/]];
const CARES = /\b(handles?|manages?|looks?|looking|cares?|responsible|heads?|charge|leads?|does|plans?|runs)\b/;
const plain = (title: string) => title.toLowerCase().replace(/['’]?\d+.*$/, "").replace(/[^a-z ]/g, " ").trim().replace(/\s+/g, " ");

export function findNames(words: string[], names: Names): { words: string[]; found: Found } {
  const found: Found = {};
  let out = [...words];
  const swap = (from: number, count: number, to: string) => { out = [...out.slice(0, from), to, ...out.slice(from + count)]; };

  for (const e of names.events) {
    const alias = plain(e.title), size = alias.split(" ").length;
    if (!alias) continue;
    for (let i = 0; i + size <= out.length; i++) {
      const said = out.slice(i, i + size).join(" ");
      // "Origin of the name" is not about the event called Origin.
      if (alias.length < 8 && out[i + size] === "of") continue;
      if (said === alias || (alias.length > 5 && said[0] === alias[0] && apart(said, alias) <= (alias.length > 9 ? 2 : 1))) { found.event ??= e.id; swap(i, size, "@event"); while (/^(20)?\d\d$/.test(out[i + 1] ?? "")) swap(i + 1, 1, "@event"); if (out[i + 1] === "@event") swap(i + 1, 1, "@event"); }
    }
  }
  for (const p of names.people) {
    const [first, ...rest] = p.name.toLowerCase().split(" ");
    for (let i = 0; i < out.length; i++) {
      const w = out[i];
      if (w !== first && w !== `${first}s` && !(first.length > 5 && w[0] === first[0] && apart(w, first) <= 1)) continue;
      found.person ??= p.id;
      swap(i, rest.length && out[i + 1] && apart(out[i + 1].replace(/s$/, ""), rest.join(" ").replace(/s$/, "")) <= 1 ? 2 : 1, "@person");
    }
  }
  let text = out.join(" ");
  for (const [id, re] of ROLES) if (re.test(text)) { found.role ??= id; text = text.replace(re, "@role"); }
  if (!found.role && /\bwho\b/.test(text) && CARES.test(text)) for (const [id, re] of AREAS) { const w = text.split(" ").find((x) => re.test(x)); if (w) { found.role = id; text = text.replace(w, "@role"); break; } }
  out = text.split(" ").filter((w, i, all) => w && !(w[0] === "@" && w === all[i - 1]));
  return { words: out, found };
}
/** The person who has a title, from the live list. */
export const holderOf = <P extends { role: string }>(role: string, people: P[]): P | undefined => {
  const want: Record<string, RegExp> = { ceo: /executive officer/i, cto: /technology|technical/i, coo: /operating/i, cfo: /financ/i, cso: /strategy/i, cmo: /management/i, staff: /of staff/i, chairman: /chair/i, design: /design/i };
  return people.find((p) => want[role]?.test(p.role));
};
