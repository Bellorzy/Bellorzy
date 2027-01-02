import type { Entry } from "./find";
import { ENQUIRIES } from "./enquiry";
import { COMMUNITY_FAQ } from "./faq";
import { SERVICES } from "./services";
import { showcaseOf } from "./showcase";

/** Every public page that is not made from the database. The search and the sitemap both read this, so a new page goes here once. */
export const STATIC: Entry[] = [
  { h: "/", t: "Home", d: "See the Unseen.", c: "Company", k: "bellorzy start" },
  { h: "/products", t: "Products", d: "Software made by Bellorzy for real problems.", c: "Products", k: "apps tools software" },
  { h: "/products/codeorbit", t: "CodeOrbit", d: showcaseOf("codeorbit")!.promise, c: "Products", k: "study tracker app learn skills hours planets free offline progress" },
  { h: "/merch", t: "Merch", d: "Hoodies and more, with the owl on them.", c: "Products", k: "shop hoodie tshirt buy clothes" },
  { h: "/services", t: "Services", d: "Workshops, partnerships, speakers and mentors.", c: "Services", k: "hire work offer" },
  ...SERVICES.map((s) => ({ h: `/services/${s.slug}`, t: s.name, d: s.short, c: "Services", k: `${s.ask} ${ENQUIRIES[s.kind].label} ${s.who}` })),
  { h: "/services/case-studies", t: "Previous work", d: "What we did at each workshop and hackathon.", c: "Services", k: "case studies portfolio proof results clients" },
  { h: "/services/enquiry", t: "Request a quotation", d: "Tell us what you need. We reply by email.", c: "Services", k: "price cost quote enquiry form book budget" },
  { h: "/labs", t: "Bellorzy Labs", d: "Where we experiment, build and release software in the open.", c: "Labs", k: "engineering innovation experiments" },
  { h: "/projects", t: "Projects", d: "Official projects, and projects by our members.", c: "Labs", k: "community software" },
  { h: "/labs/open-source", t: "Open source", d: "Our code, its licence and how to send your first change.", c: "Labs", k: "contribute github pull request git issue mit" },
  { h: "/labs/build-in-pairs", t: "Build in pairs", d: "Two people, one small useful thing, and credit for both.", c: "Labs", k: "partner teammate project" },
  { h: "/labs/ask-the-owl", t: "How we test the owl", d: "How it works, what it scored and where it fails.", c: "Labs", k: "evaluation methodology accuracy benchmark ai chatbot" },
  { h: "/labs/contributors", t: "Contributors", d: "The people whose work is in our software.", c: "Labs", k: "developers authors credits" },
  { h: "/events", t: "Events", d: "Our workshops, and the hackathons we partner on.", c: "Events", k: "register calendar" },
  { h: "/events/upcoming", t: "Upcoming events", d: "What you can still join, and how we announce the next one.", c: "Events", k: "next register date when" },
  { h: "/events/past", t: "Past events", d: "Everything we have run or helped with.", c: "Events", k: "recap previous history" },
  { h: "/events/workshops", t: "Workshops", d: "What to expect, what to bring and the ones we have taught.", c: "Events", k: "learn class certificate beginner" },
  { h: "/events/hackathons", t: "Hackathons", d: "How we help before, during and after.", c: "Events", k: "team teammates compete" },
  { h: "/events/host", t: "Host an event", d: "Bring a workshop or a speaker to your college.", c: "Events", k: "college organise organize campus invite" },
  { h: "/community", t: "Community", d: "A free community for students who want to make things.", c: "Community", k: "students members group" },
  { h: "/community/join", t: "Join Bellorzy", d: "Free, on WhatsApp, with no form to fill in.", c: "Community", k: "whatsapp member sign up register" },
  { h: "/community/opportunities", t: "Member opportunities", d: "Build, write, organise and get feedback.", c: "Community", k: "volunteer internship role do help" },
  { h: "/ambassador", t: "Campus ambassadors", d: "Start Bellorzy at your own college.", c: "Community", k: "chapter lead apply certificate" },
  { h: "/guidelines", t: "Community guidelines", d: "How we treat each other.", c: "Community", k: "rules conduct report safety" },
  { h: "/links", t: "Social channels", d: "Every place you can follow or reach us.", c: "Community", k: "instagram linkedin twitter x github social media" },
  { h: "/articles", t: "Articles", d: "What our members learn from building, competing and teaching.", c: "Articles", k: "blog read posts" },
  { h: "/articles/guidelines", t: "Editorial guidelines", d: "What to write, what we check and what happens next.", c: "Articles", k: "write article submit author editor" },
  { h: "/about", t: "About Bellorzy", d: "What we do, why the owl, and who leads it.", c: "Company", k: "company who what ask the owl" },
  { h: "/company/story", t: "Our story", d: "From Let’s Cook to Bellorzy.", c: "Company", k: "history lets cook name rebrand founded started" },
  { h: "/company/vision", t: "Our vision", d: "What is real today, and what is still a plan.", c: "Company", k: "future roadmap goals mission plan" },
  { h: "/company/impact", t: "Our impact", d: "Our numbers, and how we count them.", c: "Company", k: "statistics stats numbers results" },
  { h: "/team", t: "The Foundry", d: "The students who lead Bellorzy.", c: "Company", k: "team leadership founder ceo people" },
  { h: "/team/join", t: "Join the team", d: "What each role does, and how to apply.", c: "Company", k: "careers jobs apply volunteer roles recruitment" },
  { h: "/contact", t: "Contact", d: "Pick what it is about, and it reaches the right person.", c: "Company", k: "email phone message reach support help" },
  { h: "/partner", t: "Partner with Bellorzy", d: "How we can work together.", c: "Company", k: "partnership sponsor collaborate company" },
  { h: "/privacy", t: "Privacy policy", d: "What we collect, why, and how to have it deleted.", c: "Company", k: "data delete policy" },
  { h: "/cookies", t: "Cookies policy", d: "The cookies we use and how to remove them.", c: "Company", k: "cookie policy tracking storage browser" },
  { h: "/terms", t: "Terms of use", d: "The rules for using this site.", c: "Company", k: "legal conditions" },
  { h: "/accessibility", t: "Accessibility", d: "How we make the site work for everyone.", c: "Company", k: "screen reader keyboard" },
];
/** Parts of pages that people look for by name, and questions. They open the page that answers them. */
export const QUESTIONS: Entry[] = [
  { t: "Ask the Owl", d: "Ask anything about Bellorzy, in English, Hindi or Hinglish.", h: "/about#ask-the-owl", c: "Company", k: "owl chat chatbot ai question help assistant" },
  ...COMMUNITY_FAQ.map(([t, d]) => ({ t, d, h: "/community/join", c: "Question" })),
  ...showcaseOf("codeorbit")!.faq.map(([t, d]) => ({ t: `CodeOrbit: ${t}`, d, h: "/products/codeorbit#questions", c: "Question" })),
];
