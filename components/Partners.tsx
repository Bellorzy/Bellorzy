"use client";

import { useState } from "react";

/** Community partners, in the order they slide past. Files live in public/assets/partners. */
const PARTNERS = [
  { name: "Builders Hub", file: "builders-hub", width: 799, height: 560 },
  { name: "Insights", file: "insights", width: 959, height: 560 },
  { name: "Hack4Tech", file: "hack4tech", width: 707, height: 440 },
];

/** A strip of partner logos that slides on its own. One set fills the strip, so nobody sees the same logo twice side by side. */
export default function Partners() {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <div className={`h-partners ${paused ? "is-paused" : ""}`}>
        <div className="h-partners-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined}>
              {PARTNERS.map((p) => (
                <li key={p.file}><img className={`is-${p.file}`} src={`/assets/partners/${p.file}.webp`} alt={copy ? "" : p.name} width={p.width} height={p.height} /></li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button type="button" className="h-partners-stop" onClick={() => setPaused(!paused)} aria-label={paused ? "Play the partner logos" : "Pause the partner logos"}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" />}</svg>
      </button>
    </>
  );
}
