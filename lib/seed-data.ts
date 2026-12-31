// Initial content. `npm run db:seed` loads it into the database; pages fall back to it if the database is unreachable.
// Merch prices are placeholders, set real ones in the Team Portal before launch.
import type { EventItem, Product, SiteStats, TeamMember } from "./types";

export const seedEvents: EventItem[] = [
  {
    "id": "origin",
    "title": "Origin",
    "kind": "own",
    "status": "past",
    "dateLabel": "10 Oct 2026",
    "startsOn": "2026-10-10",
    "location": "Online, Google Meet",
    "format": "Workshop + ideathon, 6 hrs",
    "summary": "Six hours on how hackathons really work, then an ideathon to try it.",
    "description": "Our first event. An afternoon on how hackathons actually work: picking a problem, scoping it down, building a demo and pitching it. That was followed by an ideathon where teams tried it for real.",
    "facts": [
      [
        "50+",
        "participants"
      ],
      [
        "6 hrs",
        "12 PM – 6 PM"
      ],
      [
        "#1",
        "our first event"
      ]
    ],
    "link": null
  },
  {
    "id": "artifact",
    "title": "Artifact",
    "kind": "own",
    "status": "past",
    "dateLabel": "22 Nov 2026",
    "startsOn": "2026-11-22",
    "location": "Online, Google Meet",
    "format": "Hands-on workshop, 3 hrs",
    "summary": "A live, hands-on build of your own portfolio site, no templates.",
    "description": "A hands-on online session on building a personal portfolio site from scratch, live, step by step, instead of downloading a template.",
    "facts": [
      [
        "3 hrs",
        "12 – 3 PM IST"
      ],
      [
        "Live",
        "hands-on build"
      ],
      [
        "#2",
        "workshop"
      ]
    ],
    "link": null
  },
  {
    "id": "corporate-glitch-26",
    "title": "Corporate Glitch'26",
    "kind": "partner",
    "status": "past",
    "dateLabel": "21 Nov 2026",
    "startsOn": "2026-11-21",
    "location": "Paytm, Noida",
    "format": "Hackathon, community partner",
    "summary": "Community partner for a hackathon held at Paytm in Noida.",
    "description": "We came on board as a community partner for Corporate Glitch'26, a hackathon held at Paytm in Noida, and brought builders from our community to the floor.",
    "facts": [
      [
        "Partner",
        "community"
      ],
      [
        "Noida",
        "at Paytm"
      ],
      [
        "21 Nov",
        "2026"
      ]
    ],
    "link": null
  },
  {
    "id": "ravenx-2026",
    "title": "RavenX 2026",
    "kind": "partner",
    "status": "past",
    "dateLabel": "Nov 2026",
    "startsOn": "2026-11-01",
    "location": "GLA University, by Hack4Tech",
    "format": "All-girls hackathon, community partner",
    "summary": "Community partner, under an MOU, for an all-girls hackathon at GLA.",
    "description": "We were community partner, under a signed MOU, for RavenX 2026, an all-girls hackathon at GLA University organised by Hack4Tech.",
    "facts": [
      [
        "MOU",
        "signed partnership"
      ],
      [
        "All-girls",
        "hackathon"
      ],
      [
        "GLA",
        "University"
      ]
    ],
    "link": null
  },
  {
    "id": "git-github-bsa",
    "title": "Git & GitHub @ BSA",
    "kind": "own",
    "status": "upcoming",
    "dateLabel": "Coming soon",
    "startsOn": null,
    "location": "BSA College, Mathura",
    "format": "Offline workshop, beginner-first",
    "summary": "A beginner-first Git & GitHub workshop at BSA College, Mathura.",
    "description": "An offline, beginner-first Git & GitHub workshop at BSA College, Mathura. It covers commits, branches, pull requests and a first open-source contribution.",
    "facts": [
      [
        "Offline",
        "in college"
      ],
      [
        "Beginner",
        "first"
      ],
      [
        "Soon",
        "date announced shortly"
      ]
    ],
    "link": null
  }
];

export const seedProjects = [
  {
    "slug": "codeorbit",
    "title": "CodeOrbit",
    "tagline": "Our open-source project, built in the open.",
    "description": "CodeOrbit is our first open-source project, maintained by the team. Contributors from outside the team are welcome. Pick an issue, open a pull request and make your first open-source contribution with us.",
    "url": null,
    "repoUrl": "https://github.com/LetsCook-Organization/CodeOrbit",
    "tags": [
      "open source",
      "github",
      "community"
    ],
    "official": true,
    "authorName": "Bellorzy"
  }
];

export const seedTeam: TeamMember[] = [
  {
    "name": "Abhishek Goswami",
    "role": "Founder & Executive Chairman",
    "color": "#ff5a1f",
    "photo": "/assets/team/abhishek.jpg",
    "photoPosition": "30% 30%"
  },
  {
    "name": "Anirudh Kumar",
    "role": "Chief Executive Officer",
    "color": "#7b5cff",
    "photo": "/assets/team/anirudh.jpg",
    "photoPosition": "50% 55%"
  },
  {
    "name": "Parv Mishra",
    "role": "Chief Technology Officer",
    "color": "#38BDF8",
    "photo": "/assets/team/parv.jpg",
    "photoPosition": "70% 30%"
  },
  {
    "name": "Deepak",
    "role": "Chief Operations Officer & Design Lead",
    "color": "#00b9f5",
    "photo": "/assets/team/deepak.jpg",
    "photoPosition": "50% 30%"
  },
  {
    "name": "Anmol Gola",
    "role": "Chief Strategy Officer",
    "color": "#ff3d8b",
    "photo": "/assets/team/anmol.jpg",
    "photoPosition": "50% 20%"
  },
  {
    "name": "Shreyash Shukla",
    "role": "Chief Management Officer",
    "color": "#ffd23f",
    "photo": "/assets/team/shreyash.jpg",
    "photoPosition": "50% 22%"
  },
  {
    "name": "Dhruv Bhardwaj",
    "role": "CFO & Chief of Staff",
    "color": "#a35bff",
    "photo": "/assets/team/dhruv.jpg",
    "photoPosition": "50% 40%"
  }
];

export const seedStats: SiteStats = { community: 300, builders: 20, workshops: 3, partnerships: 2 };

export const seedProducts: Product[] = [
  {
    "id": "classic-tee",
    "name": "Classic Logo Tee",
    "category": "tshirts",
    "pricePaise": 59900,
    "description": "Heavyweight 240 GSM cotton tee with the owl on the chest.",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colors": [
      {
        "name": "Midnight",
        "hex": "#0A1230"
      },
      {
        "name": "White",
        "hex": "#FFFFFF"
      }
    ],
    "images": [
      "/merch/classic-tee.svg"
    ],
    "stock": null
  },
  {
    "id": "oversized-owl-tee",
    "name": "Oversized Owl Tee",
    "category": "tshirts",
    "pricePaise": 74900,
    "description": "Drop-shoulder oversized fit with a large owl print.",
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "colors": [
      {
        "name": "White",
        "hex": "#FFFFFF"
      },
      {
        "name": "Midnight",
        "hex": "#0A1230"
      }
    ],
    "images": [
      "/merch/oversized-tee.svg"
    ],
    "stock": null
  },
  {
    "id": "logo-hoodie",
    "name": "Builder Hoodie",
    "category": "hoodies",
    "pricePaise": 129900,
    "description": "Brushed fleece hoodie, embroidered owl, kangaroo pocket. Made for late-night hackathons.",
    "sizes": [
      "S",
      "M",
      "L",
      "XL",
      "XXL"
    ],
    "colors": [
      {
        "name": "Midnight",
        "hex": "#0A1230"
      },
      {
        "name": "Sapphire",
        "hex": "#2B55FF"
      }
    ],
    "images": [
      "/merch/hoodie.svg"
    ],
    "stock": null
  },
  {
    "id": "sticker-pack",
    "name": "Laptop Sticker Pack",
    "category": "stickers",
    "pricePaise": 14900,
    "description": "Eight matte vinyl stickers, the owl, the wordmark, “git push” and more.",
    "sizes": [],
    "colors": [],
    "images": [
      "/merch/stickers.svg"
    ],
    "stock": null
  },
  {
    "id": "tote-bag",
    "name": "Canvas Tote",
    "category": "accessories",
    "pricePaise": 39900,
    "description": "Heavy canvas tote that fits a 15” laptop. Screen-printed owl.",
    "sizes": [],
    "colors": [
      {
        "name": "Natural",
        "hex": "#E8E1D2"
      }
    ],
    "images": [
      "/merch/tote.svg"
    ],
    "stock": null
  },
  {
    "id": "dev-mug",
    "name": "git commit Mug",
    "category": "accessories",
    "pricePaise": 34900,
    "description": "350 ml ceramic mug: “git commit -m 'coffee'”. Dishwasher safe.",
    "sizes": [],
    "colors": [
      {
        "name": "White",
        "hex": "#FFFFFF"
      }
    ],
    "images": [
      "/merch/mug.svg"
    ],
    "stock": null
  }
];

export const seedArticle = {
  "slug": "welcome-to-bellorzy-articles",
  "title": "Welcome to Bellorzy Articles",
  "subtitle": "A place for students to write about what they build, learn and ship.",
  "tags": [
    "community",
    "writing"
  ],
  "authorName": "Bellorzy Team",
  "byTeam": true,
  "body": "Bellorzy is a student-run tech community. Until December 2026 it was called Let's Cook. The idea has not changed: learn real skills, build real projects and enter hackathons together.\n\nThis is where that work gets written down.\n\n## What belongs here\n\n- **Build logs:** how you built something, what broke, what you'd do differently.\n- **Hackathon write-ups:** the idea, the 24 hours, the demo, the result.\n- **Explainers:** a concept you finally understood, explained the way you wish someone had explained it to you.\n- **Event recaps:** what happened at a workshop and what people took away.\n\n## How to write for us\n\n1. Sign in with Google.\n2. Click **Write an article**. Write in plain Markdown: headings, lists, links and code blocks all work.\n3. Submit it. Someone from the team reads every submission and publishes it, usually within a few days.\n\nKeep it honest and specific. A short post about one real thing you shipped beats a long one about everything.\n\nBy students, for students.\n"
};
