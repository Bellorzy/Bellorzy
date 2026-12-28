"use client";

import { useRef, useState } from "react";
import { site } from "@/lib/site";

type Info = { members: number; events: string[]; team: string[] };
const COMMANDS = ["help", "about", "events", "team", "join", "clear"];

export function Terminal({ info }: { info: Info }) {
  const [log, setLog] = useState<{ q?: string; a: string[] }[]>([{ a: ["Ask the owl something. Type help to see what it knows."] }]);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const answer = (q: string): string[] => {
    switch (q) {
      case "help": return [COMMANDS.join("   ")];
      case "about": return ["A student-run tech community, open to every college in India.", `${info.members}+ members so far.`];
      case "events": return info.events;
      case "team": return info.team;
      case "join": return ["The community is on WhatsApp:", site.actionHref];
      case "hoot": return ["Hoot."];
      default: return [`The owl does not know "${q}". Type help.`];
    }
  };
  const run = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) return;
    setLog((l) => (q === "clear" ? [] : [...l, { q, a: answer(q) }]));
    requestAnimationFrame(() => body.current?.scrollTo(0, body.current.scrollHeight));
  };

  return (
    <div className="x-term">
      <div className="x-term-body" ref={body} onClick={() => input.current?.focus()}>
        <div aria-live="polite">
          {log.map((e, i) => (
            <div key={i}>{e.q && <p className="x-q">&gt; {e.q}</p>}{e.a.map((line, j) => <p key={j}>{line.startsWith("https://") ? <a href={line} target="_blank" rel="noreferrer">{line}</a> : line}</p>)}</div>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); run(input.current!.value); input.current!.value = ""; }}>
          <label><span>&gt;</span><input ref={input} aria-label="Type a command" autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>
        </form>
      </div>
      <div className="x-term-keys">{COMMANDS.slice(0, 5).map((c) => <button key={c} type="button" onClick={() => run(c)}>{c}</button>)}</div>
    </div>
  );
}
