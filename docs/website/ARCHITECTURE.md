# Site structure report

2 January 2027.

## Sitemap

```
/                          one presentation for each division
/products                  /products/codeorbit                    for people who use it
/services                  /campus  /partners  /speakers  /mentors
                           /case-studies   /enquiry               the one place for every enquiry
/labs                      /open-source  /build-in-pairs  /contributors  /ask-the-owl
/projects                  /projects/codeorbit                    for people who build it
                           /projects/new *
/events                    /upcoming  /past  /workshops  /hackathons  /host
                           /events/[id]
/community                 /join  /opportunities
/ambassador  /guidelines  /links
/articles                  /guidelines   /category/[category]     only when there is something in it
                           /articles/[slug]   /articles/new *
/about                     /company/story  /company/vision  /company/impact
/team                      /team/join
/contact  /partner
/merch  /merch/[id]  /privacy  /cookies  /terms  /accessibility
```

`*` needs sign-in, like `/account` and `/portal`.

## Old addresses

Every old page still opens. `#past`, `#host`, `#join`, `#story` and the others still land on the right part. These forward:

| From | To |
| --- | --- |
| `/partner?type=…` | `/services/enquiry?type=…`, with the choice kept |
| `/host` | `/events/host` |
| `/company` | `/about` |
| `/labs/projects` | `/projects` |
| `/join` | WhatsApp |

## Where we did not follow the brief to the letter

- **`/labs/projects` is not a page.** It would show the same one project as `/projects`. The address forwards instead.
- **Article categories are hidden.** There is one article. They appear by themselves once two categories have articles.
- **The owl is on the front page of each division, not on every page below it.** Small pages are quicker to read without it. Put it back with one word: remove `quiet` from `<Page>`.
- **Mentorship, brand resources and a product support page are left out.** They don't exist yet.
- **The roadmap says "First one live" for Products.** "Next" would clash with a Products page that already has CodeOrbit on it.

## How it is built

- Every menu, the section bars and the footer read `lib/menu.ts`. A new page goes there and in `lib/pages.ts`, which feeds the search and the sitemap. A test fails if either is forgotten.
- To add a product: add it to `lib/showcase.ts`, make its page under `app/(site)/products/`, then add it to both lists.
- Search runs in the browser over a list of public pages (`/api/search`, about 10 KB, fetched on first use). Nothing typed is sent anywhere.
- CodeOrbit's two pages read the same facts from `lib/showcase.ts`. Its screenshots are the real app with its own sample data.
- Section backgrounds are soft blue, sky and orange, in turn. They are set once, in `app/(site)/home.css` under `.mist`.
- Merch pages say "You can't order online yet" until both Razorpay keys are set. Nothing else has to change.
- No new packages and no database change.

## Tests

| Check | Result |
| --- | --- |
| Build, types | Pass |
| Unit tests | 12 of 12 |
| Menus, search, keyboard, forms, old links, Owl, phone | 65 of 65 checks |
| Links | 55 pages, none broken |
| Accessibility, automatic (axe), 51 pages, 2 sizes | 0 problems |
| 12 widths from 320 to 1920, 42 pages | Nothing cut off or overlapping |
| Lighthouse, 8 pages | Phone 97 to 100, laptop 100. Accessibility, best practices and search 100 |
| The briefs' Owl questions | 72 of 72 |

Not tested: real phones, Safari, Firefox, a person using a screen reader, real Google sign-in, real email, and the live database. The project has no lint setup.
