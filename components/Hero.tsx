"use client";

import { useState } from "react";
import Go from "./Go";
import Owl from "./Owl";
import { site } from "@/lib/site";

/** White, with the owl as the only colour. The corner button, or a click on the owl, turns the lights off. */
export default function Hero() {
  const [night, setNight] = useState(false);
  const [blink, setBlink] = useState(0);
  const flip = () => {
    setNight((n) => !n);
    setBlink((b) => b + 1);
  };

  return (
    <section className={`hero ${night ? "is-night" : ""}`}>
      <h1>See the Unseen</h1>
      <p>Discover new skills, build real technology and explore what’s possible with Bellorzy.</p>
      <div className="actions">
        <Go className="button" href={site.hero.href}>{site.hero.text}</Go>
        <Go className="button is-line" href="/services">Work with us</Go>
      </div>
      {/* Mouse shortcut for the lights button below, so it is hidden from keyboards and screen readers. */}
      <button type="button" className="owl-button" onClick={flip} tabIndex={-1} aria-hidden="true">
        <span key={blink} className={blink ? "blink" : ""}><Owl className="hero-owl" /></span>
      </button>
      <button type="button" className="lights" onClick={flip}>{night ? "Lights on" : "Lights off"}</button>
    </section>
  );
}
