import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { kindOf, KINDS } from "../../lib/enquiry";
import { lastDay, statusOn, todayInIndia } from "../../lib/event-time";
import { FOOTER, LEGAL, MENU, PAGES } from "../../lib/menu";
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
  const links = [...MENU.flatMap((m) => [m.href, ...m.items.map(([h]) => h)]), ...FOOTER.flatMap(([, l]) => l.map(([h]) => h)), ...LEGAL.map(([h]) => h), ...PAGES.map(([h]) => h)];
  for (const l of links) { const p = l.split(/[?#]/)[0]; assert.ok(pages.some((x) => new RegExp(`^${x.replace(/\[[^\]]+\]/g, "[^/]+")}$`).test(p)), l); }
});

test("the owl reads everyday English words as English", () => {
  for (const q of ["who won the match", "is it too short", "can I share it", "what age", "do you chat"]) assert.equal(wordsOf(q).lang, "en", q);
  assert.equal(wordsOf("kya kaam krte ho aap").lang, "hinglish");
});
