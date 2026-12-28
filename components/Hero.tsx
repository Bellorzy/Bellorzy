"use client";

import { useState } from "react";
import Header from "./Header";
import Owl from "./Owl";
import { site } from "@/lib/site";

export default function Hero() {
  const [night, setNight] = useState(false);
  const [blink, setBlink] = useState(0);
  const flip = () => {
    setNight((n) => !n);
    setBlink((b) => b + 1);
  };

  return (
    <section className={`hero ${night ? "is-night" : ""}`}>
      <Header />

      <div className="hero-text">
        <h1>See the Unseen</h1>
        <div className="swap" aria-live="polite">
          <p className="day-line" aria-hidden={night}>
            Bellorzy is a student-run tech community. It is open to every college in India, and to people who have never
            built anything yet.
          </p>
          <p className="night-line" aria-hidden={!night}>
            The first commit. The demo that crashed. The project you never showed anyone. That is the work we look for.
          </p>
        </div>
        <div className="actions">
          <a className="button" href={site.actionHref} target="_blank" rel="noreferrer">{site.actionLabel}</a>
          <button type="button" className="text-button" onClick={flip}>
            {night ? "Turn the lights on" : "Turn the lights off"}
          </button>
        </div>
      </div>

      {/* Mouse shortcut for the lights button above, so it is hidden from keyboards and screen readers. */}
      <button type="button" className="owl-button" onClick={flip} tabIndex={-1} aria-hidden="true">
        <span key={blink} className={blink ? "blink" : ""}><Owl className="hero-owl" /></span>
      </button>
    </section>
  );
}
