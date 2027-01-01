import type { Names } from "../../lib/owl/engine/names";
/** The same names the live site has, for tests. */
export const NAMES: Names = {
  events: [{ id: "origin", title: "Origin" }, { id: "corporate-glitch-26", title: "Corporate Glitch'26" }, { id: "artifact", title: "Artifact" }, { id: "ravenx-2026", title: "RavenX 2026" }],
  people: [["abhishek", "Abhishek Goswami", "Founder & Executive Chairman"], ["anirudh", "Anirudh Kumar", "Chief Executive Officer"], ["parv", "Parv Mishra", "Chief Technology Officer"], ["deepak", "Deepak", "Chief Operating Officer & Design Lead"], ["anmol", "Anmol Gola", "Chief Strategy Officer"], ["shreyash", "Shreyash Shukla", "Chief Management Officer"], ["dhruv", "Dhruv Bhardwaj", "Chief Financial Officer & Chief of Staff"]].map(([id, name, role]) => ({ id, name, role })),
};
