import Link from "next/link";
import Owl from "@/components/Owl";
import "./gate.css";

/**
 * The full-page setting for signing in.
 * night: dark, with only the owl's eyes showing. `--lit` (0 to 1) spreads the light; the email box raises it as you type.
 * day: the owl has recognised you.
 * mood: the owl shakes its head ("no"), or also glares ("angry") until you type again.
 */
export function Gate({ tone, lit = 0, mood, children }: { tone: "night" | "day"; lit?: 0 | 1; mood?: "no" | "angry"; children: React.ReactNode }) {
  return (
    <div className={`gate is-${tone}`} data-mood={mood} style={{ "--lit": lit } as React.CSSProperties}>
      <header className="gate-bar">
        <Link href="/" className="gate-logo" aria-label="Bellorzy home">
          <img className="on-day" src="/logo-midnight.svg" alt="" width="148" height="37" />
          <img className="on-night" src="/logo-white.svg" alt="" width="148" height="37" />
        </Link>
        <Link href="/" className="gate-back">Back to main site</Link>
      </header>
      <main className="gate-main">{children}</main>
      <div className="gate-owl" aria-hidden="true">
        <Owl className="owl-unlit" lamps />
        <Owl className="owl-lit" />
      </div>
    </div>
  );
}
