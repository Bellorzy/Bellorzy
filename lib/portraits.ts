/**
 * How each team photo is framed on the Company page, so every face is about the same size.
 * The photo itself is never changed. `zoom` brings the person closer, and `at` is the point it zooms towards.
 * It is listed by file, so a new photo with a new name starts plain and needs no line here.
 */
const FRAMES: Record<string, { zoom: number; at: string }> = {
  "/assets/team/abhishek.jpg": { zoom: 2.5, at: "22% 24%" },
  "/assets/team/anirudh.jpg": { zoom: 1.25, at: "15% 86%" },
  "/assets/team/parv.jpg": { zoom: 2.5, at: "75% 26%" },
  "/assets/team/anmol.jpg": { zoom: 1.3, at: "98% 0%" },
  "/assets/team/dhruv.jpg": { zoom: 1.8, at: "46% 47%" },
};

export const frameOf = (photo: string) => FRAMES[photo] ?? { zoom: 1, at: "50% 50%" };
