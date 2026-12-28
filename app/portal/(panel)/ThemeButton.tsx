"use client";

import { THEME_COOKIE } from "./theme";

/** Light or dark. Until someone presses it, the portal follows their device. The choice is kept in a cookie, so pages arrive in the right colours. */
export function ThemeButton() {
  const swap = () => {
    const shell = document.querySelector<HTMLElement>(".adm-shell")!;
    const dark = shell.dataset.theme === "dark" || (shell.dataset.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    shell.dataset.theme = next;
    document.cookie = `${THEME_COOKIE}=${next}; path=/portal; max-age=31536000; samesite=lax`;
  };
  return (
    <button type="button" className="adm-theme" onClick={swap}>
      <span className="to-dark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z" /></svg><i>Switch to dark mode</i></span>
      <span className="to-light"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" /><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" /></svg><i>Switch to light mode</i></span>
    </button>
  );
}
