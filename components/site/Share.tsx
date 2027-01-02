"use client";

import { useState } from "react";

/** Shares the page with the phone's own share sheet, or copies the link. */
export function Share({ title }: { title: string }) {
  const [said, setSaid] = useState("");
  const go = async () => {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setSaid("Link copied"); }
    } catch (e) { if ((e as Error).name !== "AbortError") setSaid(url); }
  };
  return <p className="x-share"><button type="button" className="x-btn x-ghost x-sm" onClick={go}>Share this article</button> <span role="status">{said}</span></p>;
}
