# How good is it?

Measured on 1 January 2027. `scripts/owl/exam.ts` was written and locked before the lessons. It was not used to choose settings.

| | Old owl | New owl |
| --- | --- | --- |
| English, one question | 267 of 373 (71.6%) | 346 of 373 (92.8%) |
| Hinglish | 31 of 82 (37.8%) | 77 of 82 (93.9%) |
| Hindi script | 1 of 22 (4.5%) | 20 of 22 (90.9%) |
| Typing mistakes | 22 of 25 (88.0%) | 25 of 25 (100%) |
| All single questions | 321 of 502 (63.9%) | 468 of 502 (93.2%) |
| Two questions in one, both answered | 0 of 49 | 39 of 49 (79.6%) |
| Follow-up questions | 14 of 39 (35.9%) | 36 of 39 (92.3%) |
| Not about Bellorzy, turned down | 67 of 80 (83.8%) | 73 of 80 (91.3%) |

Macro F1 of the new owl: 94.9%. The old owl had 30 broad topics, so it was marked kindly: any close topic counted.
The 45 questions in the brief: 45 of 45. Three failed at first and were fixed with more lessons, so that list shows nothing broke. It does not measure quality.

## Read this before quoting a number

- The same author wrote the lessons and the exam. Real students will ask in ways neither has. Expect a lower score.
- The exam ran twice: 92.0% on the first try, 93.2% on the final version. Between them, only totals and the names of weak topics were read.
- 41 of the brief's 45 questions are also in the exam, and three of the 45 were fixed after they failed. So the first score, 92%, is the cleaner one. The website shows 92%.
- It fell short of two targets: two-in-one questions (90%) and turning down other subjects (95%).
- The exam lost one question after this was measured, because that person left the team. It has 501 single questions now.
- 99.9% on its own lessons is not a measure of quality.

## Chat spelling, added the same day

A real question, "kya kaam krte ho aap?", failed. The exam's Hinglish was spelled too neatly: people type "krte", "kse", "hmare".
On 75 new questions typed that way, the first version got 52 right (69%). The fixed version got 66 (88%) before its misses were studied.
Use 88% for chat Hinglish, not the 94% in the table. Those questions are in `practice.ts` now, so they no longer measure quality.

The exam on the fixed version: single 471 of 501 (94.0%), two in one 40 of 49 (81.6%), follow-ups 35 of 39 (89.7%), other subjects turned down 72 of 80 (90.0%).
Three of its questions ("mujhe join karna hai" and two greetings) now read the same as a lesson.

## 2 January 2027

Checked the 3,819 most common English words of three letters or more. 19 were read as Hinglish, such as "won" and "short". 16 are fixed.
The exam again: single 473 of 501 (94.4%), two in one 39 of 49 (79.6%), follow-ups 35 of 39 (89.7%), other subjects turned down 72 of 80 (90.0%).

## Audit, 2 January 2027 (evening)

- The website paired 92% with 501 questions. Wrong: 92.0% was the first run, on 502. Today's 501 gives 94.4%. The website now says 92% of 502, and /labs/ask-the-owl shows both.
- Overlap: 22 of the 501 also appear in the practice set or the lessons now. Without them: 452 of 479 (94.4%). `npm run owl:exam` prints this.
- The exam was run again on the same code and gave the same numbers.

## Speed

Measured on the test machine in Chrome. Not on a real phone.

| | Old | New |
| --- | --- | --- |
| Ready, first visit | about 4 s | about 1.8 s |
| Ready, later visits | about 4 s | about 0.4 s |
| Question to answer on screen | not measured | middle 14 ms, slowest 5% 20 ms |
| Same, page slowed 4 times | not measured | middle 52 ms, slowest 5% 79 ms |
| Page JavaScript at load | 211 KB | 221 KB |
| Extra when the section opens | none | about 42 KB, in the worker |

Slowing the page does not slow the worker, so a cheap phone will take longer to learn the first time.

## Commands

- `npm run owl:test`: the brief's 45 and the practice set. Add `-v` to `npx tsx scripts/owl/test.ts` to see the misses.
- `npm run owl:tune`: choose the limits again
- `npm run owl:exam`: the locked exam. Run it rarely. Put the result in `knowledge/results.ts`, because the website shows it.

If you study the misses in the exam and fix them, it stops being a fair test. Write a new one.
