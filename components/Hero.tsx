"use client";

import { useState } from "react";
import Go from "./Go";
import Owl from "./Owl";

export default function Hero() {
  const [night, setNight] = useState(false);
  const [blink, setBlink] = useState(0);
  const flip = () => {
    setNight((n) => !n);
    setBlink((b) => b + 1);
  };

  return (
    <section className={`hero ${night ? "is-night" : ""}`}>
      <div className="hero-text">
        <h1>See the Unseen</h1>
        <p>Join a workshop, build a project or bring Bellorzy to your campus.</p>
        <div className="actions">
          <Go className="button" href="/events">Explore events</Go>
          <Go className="button is-line" href="/services">Work with us</Go>
        </div>
        <button type="button" className="text-button" onClick={flip}>{night ? "Turn the lights on" : "Turn the lights off"}</button>
      </div>

      {/* Mouse shortcut for the lights button above, so it is hidden from keyboards and screen readers. */}
      <button type="button" className="owl-button" onClick={flip} tabIndex={-1} aria-hidden="true">
        <span key={blink} className={blink ? "blink" : ""}><Owl className="hero-owl" /></span>
      </button>
    </section>
  );
}
