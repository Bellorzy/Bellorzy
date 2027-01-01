# How Ask the Owl is built

No outside AI, no keys, no cost per question. Everything runs in the visitor's browser.

| Part | File |
| --- | --- |
| Clean the words, open short forms, Hindi and Hinglish to English ideas | `lib/owl/engine/text.ts` |
| Find events, people and titles | `lib/owl/engine/names.ts` |
| Learn, mend spelling, score every topic | `lib/owl/engine/model.ts` |
| Split a question, follow-ups, decide how sure it is | `lib/owl/engine/brain.ts` |
| Bellorzy's topics, ways to ask, answers, test results | `lib/owl/knowledge/` |
| Joins the two | `lib/owl/book.ts` |
| Runs away from the page, and keeps what it learned | `lib/owl/owl.worker.ts`, `keep.ts`, `client.ts` |
| Stars, owl, answer area | `components/AskOwl.tsx`, `app/(site)/about/ask.css` |
| Tests | `scripts/owl/` |

`lib/owl/engine` knows nothing about Bellorzy. To use it for another site, give it another `Book`.

## What happens to a question

1. Words are cleaned. Misspelt words move to the nearest known word. Words it knows are never changed, so "not", "host" and "join" stay as they are.
2. Names are swapped for `@event`, `@person` or `@role`. The names come from the live site.
3. Two methods score all 90 topics: logistic regression (62%) and the closest example (38%). Both use words, word pairs, shared ideas and pieces of words.
4. Rules: an event topic needs an event. A famous name that is not ours ("CEO of Microsoft") means the question is not about us.
5. A question joined by "and", "aur" or a full stop is split, and each part is answered.
6. "It", "he" and short follow-ups use the last topic, event or person. "Start over" clears that.
7. Sure: it answers. Close between two: it asks which one. Otherwise it says it is not sure.

The limits for step 7 are in `LIMITS`. They were chosen with `npm run owl:tune` on the practice set only.

## Learning

It learns once per browser, in a worker, in 12 passes. Each pass moves the stars by real results. There is a 45 ms rest between passes
so people can watch; a question ends the rests at once. The result is kept in IndexedDB under a number made from the lessons, names
and engine version. If any of those change, it learns again.
If you change the maths in `engine/`, raise `ENGINE` in `owl.worker.ts`.

The sky is a map of topics. It is not a picture of how the model thinks.
