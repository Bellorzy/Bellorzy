# Looking after it

**A new event, person or article:** do nothing. Add it in the portal.

**Teach it without code:** portal, "Teach the owl". Add ways to ask, or a new answer. It is live at once.

**Change an answer:** edit its line in `lib/owl/knowledge/answers.ts`. Keep it to one or two short sentences, and only say what we can show.
Then change `VERIFIED` if you checked the rest.

**Add a topic:**
1. Add `["id", "Name people see", "what it means"]` to a group in `topics.ts`.
2. Add a line of 20 or more different questions in `lessons.ts`. Use `@event`, `@person` and `@role` for names.
3. Add its `case` in `answers.ts`, and a line in `NEXT` and `ASK`.
4. Add a few questions to `scripts/owl/practice.ts`, in other words.
5. Run `npm run owl:test`.

**A new page:** change the link in `answers.ts`, then run `npm run owl:facts http://localhost:3000`.

**Every month:** read the questions people sent, teach the good ones, and run `npm run owl:facts` to look for old facts.
