import type { Memory, Thought } from "./engine/brain";
import type { Names } from "./engine/names";
import type { Taught } from "./book";
import type { FromOwl, ToOwl } from "./owl.worker";

/** The page's side of the owl: start it, ask it. */
export function wakeOwl(hear: (m: Exclude<FromOwl, { is: "answer" }>) => void) {
  const worker = new Worker(new URL("./owl.worker.ts", import.meta.url), { type: "module" });
  const waiting = new Map<number, (r: { thought: Thought; ms: number }) => void>();
  let n = 0, broken = false;
  const lost: { thought: Thought; ms: number } = { ms: 0, thought: { level: "none", parts: [], choices: [], lang: "en", memory: {}, heat: [] } };
  const tell = (m: ToOwl) => worker.postMessage(m);
  worker.onmessage = ({ data }: MessageEvent<FromOwl>) => { if (data.is === "answer") { waiting.get(data.id)?.(data); waiting.delete(data.id); } else hear(data); };
  // If the worker cannot start, every question gets an honest "not sure" with a way to reach the team.
  worker.onerror = () => { broken = true; waiting.forEach((ok) => ok(lost)); waiting.clear(); };
  return {
    start: (names: Names, taught: Taught[], stars: number, still: boolean, fresh = false) => tell({ do: "start", names, taught, stars, still, fresh }),
    ask: (text: string, memory: Memory = {}) => new Promise<{ thought: Thought; ms: number }>((ok) => { if (broken) return ok(lost); waiting.set(++n, ok); tell({ do: "ask", id: n, text, memory }); }),
    stop: () => worker.terminate(),
  };
}
export type OwlClient = ReturnType<typeof wakeOwl>;
