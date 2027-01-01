"use client";

import { useMemo, useState } from "react";
import { Brain, PASSES, decide } from "@/lib/owl-brain";
import { LABELS, lessonsWith, type Taught } from "@/lib/owl-lessons";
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
          {Object.entries(LABELS).map(([id, l]) => <option key={id} value={id}>{l}</option>)}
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
export function TryOut({ taught }: { taught: Taught[] }) {
  const [q, setQ] = useState("");
  const brain = useMemo(() => { const b = new Brain(lessonsWith(taught)); while (b.epoch < PASSES) b.learn(); return b; }, [taught]);
  const name = (id: string) => LABELS[id] ?? taught.find((t) => `t${t.id}` === id)?.label ?? id;
  const r = q.trim() ? decide(brain, q) : null;
  return (
    <div className="adm-form">
      <label>Try a question<input value={q} onChange={(e) => setQ(e.target.value)} maxLength={140} placeholder="Ask it the way a student would" /></label>
      <p aria-live="polite">{!r ? `It knows ${brain.samples.length} example questions.` : r.topic ? <>It would answer with <b>{name(r.topic)}</b>, {Math.round(r.sure * 100)}% sure.</> : <>It would say it does not know{r.near.length ? <>, and suggest <b>{r.near.map(name).join(", ")}</b></> : null}.</>}</p>
    </div>
  );
}
