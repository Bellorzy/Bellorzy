import { ICONS } from "@/lib/social";

export function SocialIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Arrow({ dir = "right" }: { dir?: "right" | "up-right" | "left" }) {
  const rot = dir === "up-right" ? -45 : dir === "left" ? 180 : 0;
  return (
    <svg className="x-arr" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ transform: rot ? `rotate(${rot}deg)` : undefined }}>
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
