"use client";

import { useEffect, useRef, useState } from "react";
import type { Taught } from "@/lib/owl/book";
import { type OwlClient, wakeOwl } from "@/lib/owl/client";
import type { Thought } from "@/lib/owl/engine/brain";
import type { Names } from "@/lib/owl/engine/names";
import { GROUPS, GROUP_OF, LABELS } from "@/lib/owl/knowledge/topics";
import { teachOwl } from "../../actions";
import { Save } from "../controls";

/** Add ways to ask for something it knows, or give it a new answer. */
export function Teach({ question, guess }: { question?: { id: number; text: string }; guess?: string }) {
  const [topic, setTopic] = useState(guess ?? "");
  return (
    <form action={teachOwl} className="adm-form">
      {question && <input type="hidden" name="question" value={question.id} />}
      <label>Which answer should it give?
        <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">A new answer, which I will write</option>
          {Object.entries(GROUPS).map(([g, name]) => <optgroup key={g} label={name}>{Object.entries(LABELS).filter(([id]) => GROUP_OF[id] === g).map(([id, l]) => <option key={id} value={id}>{l}</option>)}</optgroup>)}
        </select>
      </label>
      {!topic && <>
        <label>Name of the star, in one or two words<input name="label" required minLength={2} maxLength={24} placeholder="Certificates" /></label>
        <label>The answer, short and true<textarea name="answer" required minLength={2} maxLength={400} /></label>
        <label>A link to read more, if there is one<input name="link" maxLength={300} placeholder="/events or https://" /></label>
      </>}
      <label>{topic ? "Ways people ask this, one per line" : "Ways people ask this, one per line. At least 3, and more is better"}<textarea name="asks" required defaultValue={question?.text} placeholder={"do I get a certificate\nwill there be certificates\ncertificate for the workshop"} /></label>
      <div><Save busy="Teaching…">Teach the owl</Save></div>
    </form>
  );
}

/** The same brain as the website, to try questions on. */
export function TryOut({ taught, names }: { taught: Taught[]; names: Names }) {
  const owl = useRef<OwlClient | null>(null);
  const [lessons, setLessons] = useState(0);
  const [r, setR] = useState<Thought | null>(null);
  useEffect(() => {
    const o = (owl.current = wakeOwl((m) => { if (m.is === "stars") setLessons(m.lessons); }));
    o.start(names, taught, 1, true);
    return () => o.stop();
  }, [taught, names]);
  const name = (id: string) => LABELS[id] ?? taught.find((t) => `t${t.id}` === id)?.label ?? { hello: "a hello", thanks: "a thank you", rude: "an apology" }[id] ?? id;
  const list = (p: Thought["parts"]) => p.map((x) => name(x.topic)).join(", ");
  return (
    <div className="adm-form">
      <label>Try a question<input onChange={async (e) => { const q = e.target.value; if (!q.trim()) return setR(null); const { thought } = await owl.current!.ask(q); setR(thought); }} maxLength={140} placeholder="Ask it the way a student would" /></label>
      <p aria-live="polite">{!r ? `It knows ${lessons.toLocaleString("en-IN")} example questions.` : r.level === "sure" ? <>It would answer with <b>{list(r.parts)}</b>.</> : r.level === "maybe" ? <>It would ask which one they mean: <b>{list(r.choices)}</b>.</> : <>It would say it is not sure{r.choices.length ? <>, and offer <b>{list(r.choices)}</b></> : null}.</>}</p>
    </div>
  );
}
