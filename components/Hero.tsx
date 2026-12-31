"use client";

import { useRef, useState } from "react";
import Go from "./Go";
import Owl from "./Owl";

/** It opens in the dark. A light follows the mouse and shows the pattern hidden behind the owl. */
export default function Hero() {
  const box = useRef<HTMLElement>(null);
  const [day, setDay] = useState(false);
  const [blink, setBlink] = useState(0);
  const flip = () => {
    setDay((d) => !d);
    setBlink((b) => b + 1);
  };
  const light = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    box.current!.style.setProperty("--x", `${e.clientX - r.left}px`);
    box.current!.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <section ref={box} className={`hero ${day ? "is-day" : "is-night"}`} onPointerMove={light}>
      <div className="hero-text">
        <h1>See the Unseen</h1>
        <p>Join a workshop, build a project or bring Bellorzy to your campus.</p>
        <div className="actions">
          <Go className="button" href="/events">Explore events</Go>
          <Go className="button is-line" href="/services">Work with us</Go>
        </div>
        <button type="button" className="text-button" onClick={flip}>{day ? "Turn the lights off" : "Turn the lights on"}</button>
      </div>

      {/* Mouse shortcut for the lights button above, so it is hidden from keyboards and screen readers. */}
      <button type="button" className="owl-button" onClick={flip} tabIndex={-1} aria-hidden="true">
        <span key={blink} className={blink ? "blink" : ""}><Owl className="hero-owl" /></span>
      </button>
    </section>
  );
}
