import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { kindOf, KINDS } from "../../lib/enquiry";
import { lastDay, statusOn, todayInIndia } from "../../lib/event-time";
import { find } from "../../lib/find";
import { activeIn, FOOTER, LEGAL, MENU, PAGES, QUICK, SECTIONS, sectionOf, topOf } from "../../lib/menu";
import { QUESTIONS, STATIC } from "../../lib/pages";
import { seedEvents } from "../../lib/seed-data";
import { SERVICES } from "../../lib/services";
import { timeline } from "../../lib/timeline";
import { wordsOf } from "../../lib/owl/engine/text";
import { checkoutSchema, eventRequestSchema } from "../../lib/validation";

test("an event ends on the last day in its label", () => {
  assert.equal(lastDay("10 Oct 2026", "2026-10-10"), "2026-10-10");
  assert.equal(lastDay("11 – 13 Jan 2027", "2027-01-11"), "2027-01-13");
  assert.equal(lastDay("30 Jan – 1 Feb 2027", "2027-01-30"), "2027-02-01");
  assert.equal(lastDay("Coming soon", null), null);
});
test("an event becomes a past one the day after it ends, in India", () => {
  const e = { status: "upcoming", dateLabel: "11 – 13 Jan 2027", startsOn: "2027-01-11" };
  assert.equal(statusOn(e, "2027-01-13"), "upcoming"); assert.equal(statusOn(e, "2027-01-14"), "past");
  assert.equal(statusOn({ status: "upcoming", dateLabel: "Coming soon", startsOn: null }, "2030-01-01"), "upcoming");
  assert.equal(statusOn({ ...e, status: "past" }, "2027-01-01"), "past");
  assert.equal(todayInIndia(new Date("2027-01-13T19:00:00Z")), "2027-01-14");
});
test("the login never sends people to another website", async () => {
  const src = /export const safeNext = ([\s\S]*?);\n/.exec(readFileSync("lib/user-auth.ts", "utf8"))![1].replace(/: string \| null \| undefined/, "");
  const safeNext = new Function(`return ${src}`)() as (s?: string | null) => string;
  for (const bad of ["//evil.com", "/\\evil.com", "/\\/evil.com", "https://evil.com", "/\t/evil.com", "javascript:alert(1)", "", null]) assert.equal(safeNext(bad), "/", String(bad));
  for (const ok of ["/articles/new", "/projects/new", "/merch/order/1?a=b#c"]) assert.equal(safeNext(ok), ok);
});
test("only known enquiry kinds are accepted", () => {
  assert.equal(kindOf("workshop"), "workshop"); assert.equal(kindOf("<script>"), undefined); assert.equal(kindOf(null), undefined);
  for (const s of SERVICES) assert.ok(KINDS.includes(s.kind));
  const ok = { organisation: "A College", name: "Asha", email: "a@example.com", kind: "workshop", details: "A Git workshop for eighty students." };
  assert.ok(eventRequestSchema.safeParse(ok).success);
  for (const bad of [{ kind: "party" }, { kind: undefined }, { email: "nope" }, { details: "short" }, { phone: "abc" }]) assert.ok(!eventRequestSchema.safeParse({ ...ok, ...bad }).success, JSON.stringify(bad));
});
test("nobody can order a negative or huge amount", () => {
  const d = { name: "Asha", email: "a@example.com", phone: "9999999999", line1: "1 Road", city: "Agra", state: "UP", pincode: "282001" };
  for (const qty of [0, -1, 1.5, 11]) assert.ok(!checkoutSchema.safeParse({ ...d, items: [{ productId: "x", qty }] }).success);
});
test("the story has every past event, in order", () => {
  const t = timeline(seedEvents), on = t.map((m) => m.on);
  assert.deepEqual(on, [...on].sort());
  for (const e of seedEvents.filter((x) => x.status === "past" && x.startsOn)) assert.ok(t.some((m) => m.href === `/events/${e.id}`), e.id);
});
test("services only point to events that exist", () => { for (const s of SERVICES) for (const id of s.proof) assert.ok(seedEvents.some((e) => e.id === id), id); });
test("every link in the menus has a page", () => {
  const pages: string[] = [];
  const walk = (dir: string, at: string) => { for (const n of readdirSync(dir)) { const p = `${dir}/${n}`; if (statSync(p).isDirectory()) walk(p, n.startsWith("(") ? at : `${at}/${n}`); else if (n === "page.tsx") pages.push(at || "/"); } };
  walk("app", "");
  const links = [...MENU.flatMap((m) => [m.href, ...m.big.map(([h]) => h), ...m.small.flatMap(([, l]) => l.map(([h]) => h))]), ...SECTIONS.flatMap((x) => [x.href, ...x.links.map(([h]) => h)]), ...FOOTER.flat().flatMap((x) => [x.href, ...x.links.map(([h]) => h)]), ...[LEGAL, PAGES, QUICK].flatMap((l) => l.map(([h]) => h)), ...STATIC.map((p) => p.h), ...QUESTIONS.map((p) => p.h)].filter((h) => h.startsWith("/"));
  for (const l of links) { const p = l.split(/[?#]/)[0]; assert.ok(pages.some((x) => new RegExp(`^${x.replace(/\[[^\]]+\]/g, "[^/]+")}$`).test(p)), l); }
  // And every page that does not need a login can be found in the search.
  const hidden = /^\/(portal|account|login|signin|reset-password)|\/new$|\/(checkout|order)|\[/;
  for (const p of pages.filter((x) => !hidden.test(x))) assert.ok(STATIC.some((e) => e.h === p), `${p} is not in lib/pages.ts`);
  for (const s of SERVICES) assert.ok(MENU.some((m) => m.big.some(([h]) => h === `/services/${s.slug}`)), s.slug);
});

test("the owl reads everyday English words as English", () => {
  for (const q of ["who won the match", "is it too short", "can I share it", "what age", "do you chat"]) assert.equal(wordsOf(q).lang, "en", q);
  assert.equal(wordsOf("kya kaam krte ho aap").lang, "hinglish");
});

test("each page knows its part of the site", () => {
  assert.equal(sectionOf("/")?.name, undefined); assert.equal(sectionOf("/merch"), undefined);
  for (const [p, name, top, on] of [["/products/codeorbit", "CodeOrbit", "/products", "/products/codeorbit"], ["/projects/codeorbit", "Bellorzy Labs", "/labs", "/projects"], ["/events/origin", "Bellorzy Events", "/events", undefined], ["/services/campus", "Bellorzy Services", "/services", "/services/campus"], ["/team/join", "Bellorzy", "/about", "/team/join"], ["/ambassador", "Bellorzy Community", "/community", "/ambassador"], ["/contact", "Bellorzy", "/about", "/contact"]] as const) {
    const s = sectionOf(p)!; assert.equal(s.name, name, p); assert.equal(topOf(p), top, p); assert.equal(activeIn(s, p), on, p);
  }
});
test("questions never come before pages in the search", () => {
  for (const q of ["codeorbit", "join", "phone", "account", "free"]) { const kinds = find([...STATIC, ...QUESTIONS], q).map((e) => e.c === "Question"); assert.deepEqual(kinds, [...kinds].sort((a, b) => Number(a) - Number(b)), q); }
});
test("the search finds the right page first", () => {
  const all = [...STATIC, ...QUESTIONS];
  for (const [q, h] of [["codeorbit", "/products/codeorbit"], ["workshops", "/events/workshops"], ["price", "/services/enquiry"], ["join", "/community/join"], ["github", "/labs/open-source"], ["who is the founder", "/team"], ["how do I contact you", "/contact"], ["ambassador", "/ambassador"], ["instagram", "/links"], ["jobs", "/team/join"], ["let's cook", "/company/story"], ["hackathon", "/events/hackathons"], ["code orbit", "/products/codeorbit"], ["owl", "/about#ask-the-owl"], ["contact", "/contact"], ["partnership", "/services/partners"], ["mentors", "/services/mentors"], ["projects", "/projects"], ["bellorzy labs", "/labs"], ["foundry", "/team"], ["hakathon", "/events/hackathons"], ["codeorbt", "/products/codeorbit"], ["ambasador", "/ambassador"]]) assert.equal(find(all, q)[0]?.h, h, q);
  assert.deepEqual(find(all, "xyzzy"), []); assert.deepEqual(find(all, "pizza recipe"), []); assert.deepEqual(find(all, "  "), []);
});
