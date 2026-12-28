"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { owlLook } from "@/components/Owl";
import { requestCode } from "../actions";

export function Submit({ children, busy, className = "gate-button" }: { children: React.ReactNode; busy: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending}>{pending ? busy : children}</button>;
}

/** Points the owl's eyes at the end of the typed text. */
function lookAtCaret(input: HTMLInputElement) {
  const ctx = document.createElement("canvas").getContext("2d");
  const box = input.getBoundingClientRect();
  if (!ctx) return;
  ctx.font = getComputedStyle(input).font;
  owlLook(box.left + Math.min(ctx.measureText(input.value).width, box.width), box.top + box.height / 2);
}

/** Shrinks the text of a long address so all of it stays visible. */
function fit(input: HTMLInputElement) {
  input.style.fontSize = "";
  const ratio = input.clientWidth / (input.scrollWidth + 4);
  if (ratio < 1) input.style.fontSize = `${Math.max(16, parseFloat(getComputedStyle(input).fontSize) * ratio)}px`;
}

/** How much of the owl an address lights up: all of it once it looks complete. */
const levelOf = (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 1 : Math.min(0.55, v.length * 0.025));

/** The email box. The more of an address you type, the more of the owl is lit. */
export function EmailForm({ wrong }: { wrong?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const light = (level: number) => input.current?.closest<HTMLElement>(".gate")?.style.setProperty("--lit", String(level));

  useEffect(() => {
    const box = input.current;
    if (!box) return;
    // Anything typed or autofilled before the page finished loading counts too.
    light(wrong && box.value === wrong ? 0 : levelOf(box.value));
    fit(box);
    const gate = box.closest<HTMLElement>(".gate");
    if (!gate) return;
    if (wrong && box.value === wrong) {
      box.select();
      // Restart the glare, in case the same address was sent twice.
      delete gate.dataset.mood;
      void gate.offsetWidth;
      gate.dataset.mood = "angry";
    }
    const calm = () => { gate.dataset.mood = "calm"; };
    gate.addEventListener("input", calm);
    return () => gate.removeEventListener("input", calm);
  }, [wrong]);

  return (
    <form action={requestCode} className="gate-form">
      <label htmlFor="email">Your email address</label>
      <div className="gate-line">
        <input
          ref={input} id="email" name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} required autoFocus
          defaultValue={wrong} aria-invalid={wrong ? true : undefined} aria-describedby={wrong ? "gate-error" : undefined}
          onChange={(e) => {
            light(levelOf(e.target.value));
            fit(e.target);
            lookAtCaret(e.target);
          }}
        />
        <Submit busy="Checking…">Get code</Submit>
      </div>
    </form>
  );
}

/** Six digits on six lines. One real input, so paste and phone autofill work. Sends itself on the sixth digit. */
export function CodeForm({ action, label, button }: { action: (fd: FormData) => Promise<void>; label: string; button: string }) {
  const [code, setCode] = useState("");
  return (
    <form action={action} className="gate-form">
      <label htmlFor="code">{label}</label>
      <div className="gate-line is-code">
        <input
          id="code" name="code" value={code} inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" required autoFocus
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "").slice(0, 6);
            setCode(next);
            lookAtCaret(e.target);
            const form = e.target.form;
            if (next.length === 6 && code.length < 6) setTimeout(() => form?.requestSubmit());
          }}
        />
        <Submit busy="Checking…">{button}</Submit>
      </div>
    </form>
  );
}
