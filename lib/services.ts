import type { EnquiryKind } from "./enquiry";

/**
 * Services people can ask for today. This one list feeds the menu, /services, each service page, /partner and the footer.
 * Only add a service when the team can really deliver it.
 */
export type Service = {
  slug: string;
  name: string;
  /** One line, for cards and search results. */
  short: string;
  lead: string;
  who: string;
  /** What kind of enquiry the form starts with. */
  kind: EnquiryKind;
  ask: string;
  art: "workshop" | "partnership" | "speaker" | "mentor";
  /** What we do, and what people take away. */
  bring: [string, string][];
  gain: string[];
  /** Short facts next to the form. */
  facts: [string, string][];
  /** How it goes, step by step. */
  steps: [string, string][];
  /** Extra lists with a heading. */
  more?: { title: string; items: [string, string][] }[];
  faq: [string, string][];
  /** Event ids that show we have done this. */
  proof: string[];
};

const PRICE: [string, string] = ["What does it cost?", "We don’t have a fixed price. Tell us what you need, and the team will send you a quotation."];

export const SERVICES: Service[] = [
  {
    slug: "campus", name: "Campus workshops", short: "Practical sessions where every student builds something.", kind: "workshop", ask: "Plan a workshop", art: "workshop",
    lead: "Hands-on sessions for your students. Everyone builds something during the session, not after it.",
    who: "Colleges, departments and student clubs",
    bring: [["People to teach it", "Members of the Foundry and our community lead the session and help students who get stuck."], ["The material", "We prepare the steps, the examples and the exercise."], ["A beginner-first plan", "We start from zero, so nobody needs to know how to code already."]],
    gain: ["Something they built themselves", "The steps to do it again alone", "A certificate for the workshop"],
    facts: [["Level", "Beginners welcome"], ["Where", "Online, or at your college"], ["Price", "Quotation after we know what you need"]],
    steps: [["Tell us what you need", "The topic, the date and how many students."], ["We plan it together", "We agree the session, the format and the price before anything starts."], ["We run it", "Students follow along on their own laptops."]],
    more: [
      { title: "Topics you can choose", items: [["Git and GitHub", "Save your work, share it, and work with a team."], ["Web development", "Build a website and put it online. At Artifact, students built their own portfolio."], ["AI tools", "Use AI to learn and build, and know when not to trust it."]] },
      { title: "What you need to arrange", items: [["A room and a screen", "Only if the session is at your college."], ["Internet", "Students download tools and put their work online."], ["Laptops", "One each is best. Two students can share."]] },
    ],
    faq: [PRICE, ["Do students need to know coding?", "No. Tell us their level and we will start there."], ["Can it be online?", "Yes. Our own workshops so far were online."], ["How long is a session?", "We decide that with you. Artifact took three hours."], ["Can we ask for another topic?", "Yes, ask. If we can’t teach it well, we will tell you."]],
    proof: ["artifact", "origin"],
  },
  {
    slug: "partners", name: "Event partnerships", short: "We bring teams to your hackathon and help them on the day.", kind: "community-partnership", ask: "Discuss a partnership", art: "partnership",
    lead: "You run the event. We tell students about it, bring teams, and help them take part.",
    who: "Hackathon organisers, communities and companies",
    bring: [["Promotion", "We share your event with our community."], ["Teams", "We help students find teammates and sign up."], ["Help on the day", "When we can travel, our members are there to help teams."]],
    gain: ["Registrations from students who want to build", "Teams who know what to expect", "One group of people to talk to"],
    facts: [["Your part", "You run the event and its rules"], ["Our part", "Community partner"], ["Price", "We agree it with you first"]],
    steps: [["Send us the details", "The event, the date, who can join and the registration link."], ["We agree who does what", "What we share, when we share it, and what you need from us."], ["We promote and help", "Before the event, and at it when we can."]],
    more: [{ title: "What we ask from you", items: [["Clear information", "Rules, dates and fees that students can check."], ["Fair credit", "List us as your community partner, and use our name and logo as we send them."], ["A safe event", "Students should be treated well. Our guidelines apply to our members everywhere."]] }],
    faq: [PRICE, ["Do you promise a number of registrations?", "No. We share the event honestly and tell you what we can do. More than 100 registrations for Corporate Glitch’26 came through us."], ["Do you partner with companies?", "Yes. Tell us what you are planning."], ["Can you organise the whole hackathon?", "Ask us. Both hackathons so far were run by their own organisers, with us as community partner."]],
    proof: ["ravenx-2026", "corporate-glitch-26"],
  },
  {
    slug: "speakers", name: "Speaker sessions", short: "Students from the Foundry, on what they have built.", kind: "speaker-session", ask: "Invite a speaker", art: "speaker",
    lead: "A talk by students, for students. We speak about things we have done ourselves.",
    who: "Colleges, clubs and student events",
    bring: [["A speaker from the Foundry", "You can read about each person on our team page."], ["A talk made for your audience", "We ask who is coming, then plan around them."], ["Time for questions", "Students ask more when the speaker is close to their age."]],
    gain: ["A real story, with the mistakes left in", "A first step they can take the same week", "Someone to ask afterwards"],
    facts: [["Best for", "First and second year students"], ["Where", "Online, or at your college when we can travel"], ["Price", "We agree it with you first"]],
    steps: [["Tell us about your event", "The date, the audience and what you want them to leave with."], ["We suggest a speaker and a topic", "You say yes before we go ahead."], ["We speak", "And stay for questions."]],
    more: [{ title: "What we can talk about", items: [["Starting a student community", "How Let’s Cook began, and why it became Bellorzy."], ["Going to your first hackathon", "How to choose a problem, make it small and show it."], ["Starting with open source", "How a beginner can make a first contribution, with CodeOrbit as the example."]] }],
    faq: [PRICE, ["Are your speakers industry experts?", "No. They are students who build things and run a community, and they say so."], ["Can we choose the speaker?", "Yes, ask for someone by name. It depends on their exams and travel."]],
    proof: ["origin"],
  },
  {
    slug: "mentors", name: "Judges and mentors", short: "Feedback for teams, before and after the demo.", kind: "mentoring", ask: "Request a mentor", art: "mentor",
    lead: "People from our team sit with your participants, ask good questions, and tell them what to fix next.",
    who: "Hackathons, project fairs and student teams",
    bring: [["Mentoring during the event", "We help teams get unstuck and cut an idea down to what they can finish."], ["Project feedback", "We look at the idea, the code and the demo, and say what works and what doesn’t."], ["Judging", "For student-level events, using the rules you give us."]],
    gain: ["A smaller, clearer idea", "A better demo", "Honest next steps, wherever they finish"],
    facts: [["Best for", "Student hackathons and projects"], ["Where", "Online, or at the venue when we can travel"], ["Price", "We agree it with you first"]],
    steps: [["Tell us about the event", "The theme, the number of teams and the hours."], ["We say who can come", "And what they know, so you can decide."], ["We help on the day", "Each team gets someone who listens first."]],
    faq: [PRICE, ["We lost a hackathon. Can you still help?", "Yes. Send us your project and we will tell you what we would improve."], ["Do you promise that a team will win?", "No. We can’t promise a prize, a selection or funding."], ["Is this a mentorship programme?", "No, not yet. This is help for an event or one project."]],
    proof: ["corporate-glitch-26"],
  },
];

export const serviceOf = (slug: string) => SERVICES.find((s) => s.slug === slug);
