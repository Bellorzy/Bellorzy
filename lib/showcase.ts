/** What the site says about our own projects beyond the database: facts read from each project's repository. Update them when a new version ships. */
export type Showcase = {
  status: string;
  about: string;
  image: { name: string; alt: string };
  live: string;
  stack: string[];
  licence: string;
  contributors: string[];
  issues: string;
};

const SHOWCASE: Record<string, Showcase> = {
  codeorbit: {
    status: "Live, version 0.2.0",
    about: "A free study tracker for people learning to code. Add your skills, log your hours and watch each skill grow as a planet. It works offline, and your data never leaves your browser.",
    image: { name: "codeorbit", alt: "CodeOrbit's home screen with sample data: 6.5 of 12 hours studied this week, and skills shown as planets in orbit" },
    live: "https://letscook-organization.github.io/CodeOrbit/",
    stack: ["JavaScript", "HTML", "CSS", "Chart.js"],
    licence: "MIT, open source",
    contributors: ["Abhishek Goswami", "Anirudh Kumar", "Abhinna Singh"],
    issues: "https://github.com/LetsCook-Organization/CodeOrbit/issues?q=is%3Aopen+label%3A%22good+first+issue%22",
  },
};

export const showcaseOf = (slug?: string): Showcase | undefined => (slug ? SHOWCASE[slug] : undefined);
