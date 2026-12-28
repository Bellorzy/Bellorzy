# Bellorzy website

Needs Node.js 20.9 or newer.

    npm install
    npm run db:seed
    npm run dev

Then open http://localhost:3000

Without `DATABASE_URL`, the site uses its own local database in `.data/`. Stop `npm run dev` before you run
`db:seed` or `admin:invite`, because only one program can open that database at a time.

## Team portal

Make yourself an admin, then open the link it prints:

    npm run admin:invite -- you@example.com "Your Name"

The portal is at `/portal`: tasks, review queue, events, ambassadors, applications, orders, products, members.

## Where things are

- Main button, email, menu: `lib/site.ts`
- Social links: `lib/social.ts`
- First content (events, team, merch, numbers): `lib/seed-data.ts`. Later, edit most of it in the portal.
- Pages: `app/(site)/`. Portal: `app/portal/`. Forms and payments: `app/api/`
- Homepage styles: `app/(site)/home.css`. Other pages: `app/(site)/site.css`
- Database tables: `lib/db/schema.ts`

## Before going live

Copy `.env.example` to `.env` and fill in the database, email, Google sign-in and Razorpay values.
`.env.local` turns on a test sign-in for local work only.
