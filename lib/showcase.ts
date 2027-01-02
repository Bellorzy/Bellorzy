/** What the site says about our own projects beyond the database: facts read from each project's repository. Update them when a new version ships. */
export type Showcase = {
  status: string;
  /** How many automatic tests there are. Count them with `npm test` in the project. */
  tests: number;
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
  /** For the product page, written for the people who use it. */
  tagline: string;
  promise: string;
  who: [string, string][];
  /** Real screens, with the app's own sample data. Files: public/assets/projects/<name>-1600.webp and -800.webp. */
  screens: { name: string; title: string; text: string; alt: string }[];
  phone: { file: string; alt: string };
  faq: [string, string][];
  /** For the engineering page, written for the people who change it. */
  parts: [string, string][];
  files: string;
  checks: [string, string][];
  next: string[];
  /** What it can’t do yet. Say it before people find out. */
  limits: [string, string][];
  docs: [href: string, name: string, what: string][];
  /** People thanked in the changelog who are not in the team. */
  thanks: { name: string; url: string; for: string }[];
};

/** CodeOrbit facts that are used more than once. Checked in its repository on 2 January 2027. */
const ORBIT = { version: "0.2.0", tests: 101 };

const SHOWCASE: Record<string, Showcase> = {
  codeorbit: {
    status: `Live, version ${ORBIT.version}`,
    tests: ORBIT.tests,
    about: "A free study tracker for people learning to code. Add your skills, log your hours and watch each skill grow as a planet. It works offline, and your data never leaves your browser.",
    image: { name: "codeorbit-home", alt: "CodeOrbit's home screen with sample data: 6.5 of 12 hours studied this week, and skills shown as planets in orbit" },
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
    tagline: "Watch your skills grow.",
    promise: "Track what you learn, record the hours, and see how far you have come.",
    who: [
      ["Students", "Learning to code next to college, in the hours that are left."],
      ["People teaching themselves", "No course and no marks, so nothing else tells you that you are improving."],
      ["Anyone with several skills on the go", "Python, design, a language. Each one gets its own planet."],
    ],
    screens: [
      { name: "codeorbit-home", title: "Your week, at a glance", text: "Home shows the hours you studied in the last seven days, next to your own goal. Every skill is a planet. The further along you are, the bigger it gets.", alt: "Home screen: 6.5 of 12 hours studied, and six skills as planets" },
      { name: "codeorbit-skills", title: "Every skill in one place", text: "Give each skill a level and a status. Move it forward by ten percent when you have earned it.", alt: "Skills screen: cards for React, TypeScript and Python with their progress" },
      { name: "codeorbit-sessions", title: "Write down the time you put in", text: "What you studied, how long, and how. Thirty minutes takes one tap, and your days in a row are counted for you.", alt: "Study sessions screen: total hours, number of sessions and today’s goal" },
      { name: "codeorbit-progress", title: "One honest number", text: "A score from 0 to 100 for your last seven days. Tap it and the app shows how it was worked out.", alt: "Progress screen: a score of 65 out of 100, badges and totals" },
    ],
    phone: { file: "/assets/projects/codeorbit-phone-780.webp", alt: "CodeOrbit on a phone, showing 6.5 of 12 hours studied this week" },
    faq: [
      ["Is it really free?", "Yes. It is open source under the MIT licence, and there is no paid version."],
      ["Do I need an account?", "No. Open it and start."],
      ["Can you see my data?", "No. There is no server behind it. Your data stays in your own browser."],
      ["Can I use it on my phone?", "Yes, and you can add it to your home screen. Your phone and your laptop keep separate data. To move it, save a backup on one and restore it on the other."],
      ["Does it work without internet?", "Yes, after you have opened it once online. Nothing is uploaded when you come back online, because nothing ever leaves your device."],
      ["I cleared my browser. Can I get my data back?", "Only from a backup file you saved earlier. Without one it is gone, because it only ever lived in that browser."],
      [`Why is it version ${ORBIT.version}?`, "It is still early. Until version 1.0, features and the way data is saved may change."],
      ["I found a bug. Where do I tell you?", "On GitHub, or write to us from the contact page."],
    ],
    parts: [
      ["JavaScript, HTML and CSS", "The whole app. No framework and no build step, so every line can be read as it is."],
      ["Chart.js", "The five charts on the Progress screen."],
      ["localStorage", "Keeps your data in the browser. One file, storage.js, is the only one that touches it."],
      ["A service worker", "Lets the app open without internet and be installed."],
      ["GitHub Pages", "Hosts the live app, straight from the repository."],
    ],
    files: `CodeOrbit/
  index.html        the only page (8 screens)
  sw.js             works offline
  assets/js/
    app.js          start reading here
    storage.js      the only file that saves data
    utils.js        dates, days in a row, the score
    charts.js       draws the charts
    skills.js ...   one file for each screen
  tests/            ${ORBIT.tests} automatic tests`,
    checks: [
      ["Tests in four time zones", "Dates are easy to get wrong, so the same tests run in four time zones on every pull request."],
      ["The same style everywhere", "ESLint and Prettier check each change. The live app only updates when they pass."],
      ["Someone else reads it", "Every change is reviewed by another person before it goes in."],
    ],
    next: ["Better support for keyboards and screen readers", "Tests that click through the app", "Safe upgrades for data saved by older versions", "Reports you can export", "Bringing in activity from GitHub"],
    limits: [
      ["No sync", "Each device keeps its own data. You move it with a backup file."],
      ["One copy of your data", "It lives in the browser. Clear the browser without a backup, and it is gone."],
      ["Tests cover the logic, not the clicks", "Dates, scores and saving are tested. Using the app in a real browser is still checked by hand."],
    ],
    docs: [
      ["https://github.com/Bellorzy/CodeOrbit/blob/main/CONTRIBUTING.md", "Contributing guide", "From fork to pull request"],
      ["https://github.com/Bellorzy/CodeOrbit/blob/main/docs/ARCHITECTURE.md", "Architecture", "The data format and the overall design"],
      ["https://github.com/Bellorzy/CodeOrbit/blob/main/docs/DECISIONS.md", "Decisions", "Why things are built this way, and what we gave up"],
      ["https://github.com/Bellorzy/CodeOrbit/blob/main/CHANGELOG.md", "Changelog", "What changed in each version, and what is waiting for the next one"],
      ["https://github.com/Bellorzy/CodeOrbit/blob/main/SECURITY.md", "Security", "How to report a security problem in private"],
    ],
    thanks: [{ name: "@bfs2021", url: "https://github.com/bfs2021", for: "Fixed “Your best day”, which showed the wrong weekday in some time zones." }],
    releases: [{ version: ORBIT.version, on: "8 November 2026", text: "A calmer design, offline use, a review of your week and reminders to back up." }],
  },
};

export const showcaseOf = (slug?: string): Showcase | undefined => (slug ? SHOWCASE[slug] : undefined);
