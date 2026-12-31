/**
 * How each team photo is framed on the Company page, so every face is about the same size.
 * The photo itself is never changed. `zoom` brings the person closer, and `at` is the point it zooms towards.
 * It is listed by file, so a new photo with a new name starts plain and needs no line here.
 */
const FRAMES: Record<string, { zoom: number; at: string }> = {
  "/assets/team/parv.jpg": { zoom: 2.5, at: "75% 26%" },
  "/assets/team/anmol.jpg": { zoom: 1.3, at: "98% 0%" },
  "/assets/team/dhruv.jpg": { zoom: 1.8, at: "46% 47%" },
};

export const frameOf = (photo: string) => FRAMES[photo] ?? { zoom: 1, at: "50% 50%" };

/** Newer photos for files the database still names. When the database has the new names, delete this and the old files. */
const NEWER: Record<string, string> = {
  "/assets/team/abhishek.jpg": "/assets/team/abhishek-2.jpg",
  "/assets/team/anirudh.jpg": "/assets/team/anirudh-2.jpg",
};
export const newest = (photo: string | null) => (photo && NEWER[photo]) || photo;
