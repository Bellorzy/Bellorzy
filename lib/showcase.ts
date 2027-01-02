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
  /** For the project's own page. */
  problem: string;
  features: [string, string][];
  start: [string, string][];
  data: [string, string][];
  releases: { version: string; on: string; text: string }[];
};

const SHOWCASE: Record<string, Showcase> = {
  codeorbit: {
    status: "Live, version 0.2.0",
    about: "A free study tracker for people learning to code. Add your skills, log your hours and watch each skill grow as a planet. It works offline, and your data never leaves your browser.",
    image: { name: "codeorbit", alt: "CodeOrbit's home screen with sample data: 6.5 of 12 hours studied this week, and skills shown as planets in orbit" },
    live: "https://bellorzy.github.io/CodeOrbit/",
    stack: ["JavaScript", "HTML", "CSS", "Chart.js"],
    licence: "MIT, open source",
    contributors: ["Abhishek Goswami", "Anirudh Kumar", "Abhinna Singh"],
    issues: "https://github.com/Bellorzy/CodeOrbit/issues?q=is%3Aopen+label%3A%22good+first+issue%22",
    problem: "When you learn to code, your progress is spread out. Notes are in one app, projects are on GitHub and goals are in your head. So it is hard to see that you are getting better, and that is when people stop.",
    features: [
      ["See your week", "Hours you studied against your own goal, and what is coming up."],
      ["Skills as planets", "Each skill is a planet. It grows as you get better at it."],
      ["Study sessions", "Write down what you studied and for how long. Your days in a row are counted for you."],
      ["Projects and goals", "Keep the status, the links and the due date in one place."],
      ["Charts that make sense", "Five simple charts, and a short look back at the week."],
      ["Works offline", "Install it on a phone or computer. It opens without internet after the first visit."],
    ],
    start: [["Open the app", "There is no account and nothing to pay."], ["Add one skill", "Or try it with sample data first."], ["Log your first session", "Thirty minutes is enough to see something move."]],
    data: [
      ["Where it is kept", "In your own browser, on your own device. We never see it."],
      ["Back it up", "Settings can save everything to a file, and bring it back from that file."],
      ["What we can’t do", "If you clear your browser and have no backup file, the data is gone. We have no copy of it."],
    ],
    releases: [{ version: "0.2.0", on: "November 2026", text: "A calmer design, offline use, a review of your week and reminders to back up." }],
  },
};

export const showcaseOf = (slug?: string): Showcase | undefined => (slug ? SHOWCASE[slug] : undefined);
