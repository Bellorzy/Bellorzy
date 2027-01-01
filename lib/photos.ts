/**
 * Real event photos, by event id. Files live in public/assets/events as <name>-1600.webp and <name>-800.webp, cropped to 16:9.
 * The first one is the event's main picture. Only add photos that we may publish.
 */
export type Photo = { name: string; alt: string; /** Only the 800 file exists, so it is never shown large. */ small?: boolean };

const PHOTOS: Record<string, Photo[]> = {
  artifact: [{ name: "artifact-portfolio", small: true, alt: "The portfolio site shown on screen during the workshop, with a menu and a portrait photo" }],
  origin: [{ name: "origin-idea-collision", small: true, alt: "A slide from the workshop called Idea Collision: late assignment submissions plus food delivery apps makes live assignment tracking" }],
  "corporate-glitch-26": [
    { name: "corporate-glitch-26-everyone", alt: "A room full of hackathon participants posing for a group photo, with laptops on the tables in front" },
    { name: "corporate-glitch-26-paytm", alt: "Seven people standing in front of the Paytm sign on an office wall" },
  ],
};

export const photosOf = (eventId?: string): Photo[] => (eventId && PHOTOS[eventId]) || [];

/** Drawn covers for homepage cards, for events that only have screenshots. Real pictures stay on the event's own page. */
export const COVERS: Record<string, string> = {
  origin: "/assets/events/cover-origin.svg",
  artifact: "/assets/events/cover-artifact.svg",
};
