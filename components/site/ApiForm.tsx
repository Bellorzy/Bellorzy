"use client";

import { createContext, useContext, useEffect, useRef, useState, type FormEvent } from "react";

type State = { status: "idle" | "sending" | "done" | "error"; error?: string; fields?: Record<string, string>; data?: Record<string, unknown> };
const Errs = createContext<Record<string, string>>({});

/**
 * Posts the form as JSON to `endpoint`. Repeated names become arrays (checkbox groups).
 * Server replies { error, fields } on 4xx — field messages show under the matching <Field>.
 */
export function ApiForm({ endpoint, children, submit = "Send", done, className, arrays = [], onDone }: {
  endpoint: string; children: React.ReactNode; submit?: string; done: React.ReactNode | ((d: Record<string, unknown>) => React.ReactNode);
  className?: string; arrays?: string[]; onDone?: (d: Record<string, unknown>) => void;
}) {
  const [s, set] = useState<State>({ status: "idle" });
  const busy = useRef(false), form = useRef<HTMLFormElement>(null), thanks = useRef<HTMLDivElement>(null);
  // Take people to what happened: the first answer to fix, or the thank-you note.
  useEffect(() => {
    if (s.status === "error") form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
    if (s.status === "done") thanks.current?.focus();
  }, [s]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return; // A double click sends once.
    busy.current = true;
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {};
    for (const k of new Set(fd.keys())) {
      const all = fd.getAll(k).map(String);
      body[k] = all.length > 1 || arrays.includes(k) ? all : all[0];
    }
    for (const k of arrays) if (!(k in body)) body[k] = [];
    set({ status: "sending" });
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const out = await res.json().catch(() => ({}));
      if (res.ok) { set({ status: "done", data: out }); onDone?.(out); }
      else set({ status: "error", error: out.error ?? "Something went wrong. Try again.", fields: out.fields });
    } catch {
      set({ status: "error", error: "You seem to be offline. Your answers are still here, so try again." });
    } finally {
      busy.current = false;
    }
  }

  if (s.status === "done")
    return <div ref={thanks} tabIndex={-1} className={`x-form x-form-done ${className ?? ""}`} role="status">{typeof done === "function" ? done(s.data ?? {}) : done}</div>;

  return (
    <Errs.Provider value={s.fields ?? {}}>
      <form ref={form} className={`x-form ${className ?? ""}`} onSubmit={onSubmit} noValidate>
        {children}
        <label className="x-hp" aria-hidden="true">Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
        {s.status === "error" && <p className="x-form-msg x-err" role="alert">{s.error}</p>}
        <div><button className="x-btn x-red" disabled={s.status === "sending"}>{s.status === "sending" ? "Sending…" : submit}</button></div>
      </form>
    </Errs.Provider>
  );
}

export function Field({ name, label, optional, hint, as = "input", children, ...rest }: {
  name: string; label: string; optional?: boolean; hint?: string; as?: "input" | "textarea" | "select"; children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const err = useContext(Errs)[name];
  const id = `f-${name}`;
  const props = { id, name, "aria-invalid": !!err || undefined, "aria-describedby": err ? `${id}-e` : undefined, ...rest } as Record<string, unknown>;
  return (
    <label className={`x-fld${err ? " x-bad" : ""}`} htmlFor={id}>
      <span>{label}{optional && <em> (optional)</em>}</span>
      {as === "textarea" ? <textarea {...props} /> : as === "select" ? <select {...props}>{children}</select> : <input {...props} />}
      {hint && !err && <small className="x-hint">{hint}</small>}
      {err && <small className="x-err" id={`${id}-e`}>{err}</small>}
    </label>
  );
}

/** Toggle chips that submit as a repeated field. */
export function Chips({ name, options, label }: { name: string; options: readonly string[]; label: string }) {
  const [on, setOn] = useState<string[]>([]);
  const err = useContext(Errs)[name];
  return (
    <fieldset className={`x-fld${err ? " x-bad" : ""}`} style={{ border: 0, padding: 0, margin: 0 }}>
      <span>{label}</span>
      <div className="x-pick">
        {options.map((o) => {
          const sel = on.includes(o);
          return (
            <button type="button" key={o} className="x-chip" aria-pressed={sel} onClick={() => setOn((c) => (sel ? c.filter((x) => x !== o) : [...c, o]))}>{o}</button>
          );
        })}
      </div>
      {on.map((o) => <input key={o} type="hidden" name={name} value={o} />)}
      {err && <small className="x-err">{err}</small>}
    </fieldset>
  );
}
