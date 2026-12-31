"use client";

import { useEffect, useRef, useState } from "react";
import Go from "@/components/Go";
import { answer, understand, type Line, type OwlFacts } from "@/lib/owl-answers";

const QUICK = ["help", "about", "events", "team", "join", "clear"];
const HELLO: Line[] = ["Hello. I know Bellorzy quite well.", "Type a word like story, founder or codeorbit, or ask in your own words. Type help to see everything."];

function Say({ line }: { line: Line }) {
  if (typeof line === "string") return <p>{line}</p>;
  if ("label" in line) return <p><b>{line.label}</b> {line.text}</p>;
  return <p>{line.href.startsWith("/") ? <Go href={line.href}>{line.go}</Go> : <a href={line.href} {...(line.href.startsWith("https:") && { target: "_blank", rel: "noreferrer" })}>{line.go}</a>}</p>;
}

/** Ask the Owl: a small command box that answers from the site's own data. */
export function Terminal({ facts }: { facts: OwlFacts }) {
  const [log, setLog] = useState<{ q: string; a: Line[] }[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const asked = useRef<string[]>([]);
  const at = useRef(0);

  // Show a new answer from its first line. Only the box scrolls, never the page.
  useEffect(() => {
    const last = body.current?.querySelector<HTMLElement>(".x-say:last-of-type");
    body.current?.scrollTo({ top: log.length && last ? last.offsetTop - 16 : 0 });
  }, [log]);

  const run = (raw: string) => {
    const q = raw.trim().replace(/\s+/g, " ");
    if (!q) return;
    if (asked.current.at(-1) !== q) asked.current.push(q);
    at.current = asked.current.length;
    const command = understand(q);
    setLog((l) => (command === "clear" ? [] : [...l, { q, a: answer(command, q, facts) }]));
  };
  /** Up and down bring back what was typed before. */
  const recall = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    at.current = Math.max(0, Math.min(asked.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1)));
    e.currentTarget.value = asked.current[at.current] ?? "";
  };

  return (
    <div className="x-term">
      <div className="x-term-box">
        <div className="x-term-body" ref={body} tabIndex={0} role="log" aria-label="Answers from the owl">
          <div className="x-say">{HELLO.map((l, i) => <Say key={i} line={l} />)}</div>
          {log.map((e, i) => (
            <div className="x-say" key={i}><p className="x-q">&gt; {e.q}</p>{e.a.map((l, j) => <Say key={j} line={l} />)}</div>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); run(input.current!.value); input.current!.value = ""; }}>
          <label><span aria-hidden="true">&gt;</span><input ref={input} onKeyDown={recall} aria-label="Ask the owl" placeholder="Type here" maxLength={120} enterKeyHint="send" autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>
        </form>
      </div>
      <div className="x-term-keys">{QUICK.map((c) => <button key={c} type="button" onClick={() => run(c)}>{c}</button>)}</div>
    </div>
  );
}
