# Bellorzy website

Needs Node.js 20.9 or newer.

    npm install
    npm run db:seed
    npm run dev

Then open http://localhost:3000. Run the tests with `npm test`.

Without `DATABASE_URL`, the site uses its own local database in `.data/`. Stop `npm run dev` before you run
`db:seed` or `team:sync`, because only one program can open that database at a time.

## Team portal

Sign-in is at `/portal/login`, with an emailed 6-digit code or Google. Only emails on the team list can get in.

1. Copy `team.example.json` to `team.local.json` and list the team. Git ignores this file.
2. Stop the site, then run `npm run team:sync -- --only`.

`--only` also removes access for anyone not in the file. Admins can add and remove people in the portal under Members.
Codes are emailed through Gmail (`GMAIL_USER`, `GMAIL_APP_PASSWORD`) or Resend (`RESEND_API_KEY`). With neither, they are
printed in the terminal running `npm run dev`.
For Google, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The portal uses the same redirect address as the site.

## Where things are

- Main button, email, menu: `lib/site.ts`
- Social links: `lib/social.ts`
- First content (events, team, merch, numbers): `lib/seed-data.ts`. Later, edit most of it in the portal.
- Pages: `app/(site)/`. Portal: `app/portal/`. Forms and payments: `app/api/`
- Services, enquiry kinds and menu: `lib/services.ts`, `lib/enquiry.ts`, `lib/menu.ts`
- A new page also goes in `lib/pages.ts`, for the search and the sitemap. See `docs/website/ARCHITECTURE.md`
- Homepage styles: `app/(site)/home.css`. Other pages: `app/(site)/site.css`
- Ask the Owl: `lib/owl/`. Start with `docs/ask-the-owl/MAINTENANCE.md`
- Database tables: `lib/db/schema.ts`

## Speed

- Public pages are stored ready-made and refreshed every 5 minutes. Saving something in the portal refreshes them at once.
  A change made directly in the database can take up to 5 minutes to show.
- `vercel.json` runs the site in Mumbai (`bom1`), next to the database. If the database moves, change the region too.
- `npm run dev` is always slower than the live site. To feel the real speed, run `npm run build`, then `npm start`.

## Before going live

Copy `.env.example` to `.env` and fill in the database, email, Google sign-in and Razorpay values.
`.env.local` turns on a test sign-in for local work only.
