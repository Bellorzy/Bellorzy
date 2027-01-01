# What the owl knows

13 groups, 86 topics people can see, about 4,500 ways to ask.

- `topics.ts`: groups, names of topics, what "it" means after each one, famous names that are not ours
- `lessons.ts`: ways to ask, one line per topic
- `answers.ts`: answers, links, follow-up buttons, Hinglish answers, where facts come from

`npm run owl:facts` lists every topic with its answer, source and the day it was checked.
`npm run owl:facts http://localhost:3000` checks every link in the answers against a running site.

Events, people, member count, projects and articles come from the live site. They are never written by hand in the answers.

## Facts we have not decided

The owl says so for: workshop prices, event certificates, prizes, team size, company registration, sponsorship.
When one is decided, change its answer and take it out of `MISSING` in `answers.ts`.

## Languages

It understands English, Hinglish, and some Hindi script. Ten answers also have a Hinglish version. The rest are in English.
