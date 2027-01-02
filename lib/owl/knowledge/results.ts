/**
 * From `npm run owl:exam`. Update `now` when the exam is run on a new version. The website shows these numbers.
 * `right` of `questions` is the first time the owl took the test, before anyone could learn from its mistakes, so that is the one we quote.
 * `now` is a later version on the same test. One question was removed in between, because that person left the team. See /labs/ask-the-owl.
 */
export const EXAM = {
  questions: 502, right: 92, outside: 90, first: "2027-01-01",
  now: { date: "2027-01-02", single: [473, 501], fresh: [452, 479], english: [349, 372], hinglish: [78, 82], hindi: [21, 22], typos: [25, 25], several: [39, 49], followUps: [35, 39], outside: [72, 80] },
} as const;
