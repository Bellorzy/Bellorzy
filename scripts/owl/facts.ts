/** npm run owl:facts. Every topic with its answer, source, age and links, for whoever checks the facts. Add a site address to test the links: npm run owl:facts http://localhost:3000 */
import { GROUP_OF, LIVE, MISSING, SOURCE, VERIFIED, answerTo } from "../../lib/owl/knowledge/answers"; import { LABELS } from "../../lib/owl/knowledge/topics"; import { builtIn } from "../../lib/owl/book"; import { NAMES } from "./names";
const site = process.argv[2], links = new Set<string>();
const facts = { members: 300, values: ["Start before you feel ready"], articles: 1, projects: 1, team: NAMES.people.map((p) => ({ ...p, photo: null })), events: NAMES.events.map((e, i) => ({ ...e, when: `date ${i + 1}`, where: "Online, Google Meet", about: "About it.", upcoming: false, own: i % 2 === 0, link: null, pic: "" })) };
const main = async () => {
  for (const id of [...Object.keys(LABELS), "new_build"]) {
    const a = answerTo({ topic: id, event: "origin", person: "parv", role: "ceo" }, facts, [], { lessons: 0, topics: 0 });
    a.go?.forEach((g) => links.add(g.href)); a.next?.filter((n) => !LABELS[n] && !["new_build"].includes(n)).forEach((n) => console.log("UNKNOWN FOLLOW-UP", id, n)); a.options?.forEach(([, t]) => { if (!LABELS[t] && t !== "new_build") console.log("UNKNOWN OPTION", t); });
    if (!site) console.log(`${id} | ${GROUP_OF[id] ?? "-"} | ${builtIn.find((l) => l.topic === id)?.asks.length ?? 0} ways to ask | ${LIVE.includes(id) ? "live data" : MISSING.includes(id) ? "NOT DECIDED YET" : `checked ${VERIFIED}`} | ${SOURCE[GROUP_OF[id]] ?? ""}\n    ${a.say.join(" ")}`);
  }
  if (site) for (const l of links) { if (!l.startsWith("/")) { console.log("other", l); continue; } const r = await fetch(site + l, { redirect: "manual" }), [, hash] = l.split("#"); const html = r.status === 200 && hash ? await r.text() : ""; console.log(r.status, l, hash && !html.includes(`id="${hash}"`) ? "NO SUCH PLACE ON THE PAGE" : ""); }
};
main();
