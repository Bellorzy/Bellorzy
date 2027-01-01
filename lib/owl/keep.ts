/** Keeps what the owl learned in this browser, so it learns once and not on every visit. Only the model is kept. Never questions. */
import type { Saved } from "./engine/model";
const DB = "bellorzy-owl", STORE = "brain";

const open = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = <T,>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>) => open().then((db) => new Promise<T>((ok, no) => { const r = work(db.transaction(STORE, mode).objectStore(STORE)); r.onsuccess = () => { ok(r.result); db.close(); }; r.onerror = () => { no(r.error); db.close(); }; }));

/** A new version of the lessons, names or engine has a new number, so an old brain is never used. */
export async function recall(version: string): Promise<Saved | null> {
  try { const got = await run("readonly", (s) => s.get("now")) as (Saved & { version: string }) | undefined; return got?.version === version ? got : null; } catch { return null; }
}
/** There is one place to keep it, so a new one replaces the old one. */
export async function keep(version: string, s: Saved) { try { await run("readwrite", (st) => st.put({ version, weights: s.weights, bias: s.bias }, "now")); } catch { /* Private windows may refuse. Then it learns again next time. */ } }
