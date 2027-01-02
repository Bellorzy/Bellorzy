/** What people can ask us for. The id is used in links (/partner?type=workshop) and the label is saved with the request. */
export const ENQUIRIES = {
  workshop: { label: "Workshop", details: "The topic, the students’ level and what you want them to build", event: true },
  "community-partnership": { label: "Community partnership", details: "What the event is, who can join and what you need from us", event: true },
  hackathon: { label: "Hackathon", details: "The theme, how long it is and what you want us to do", event: true },
  "speaker-session": { label: "Speaker session", details: "The audience and what the talk should be about", event: true },
  mentoring: { label: "Mentoring", details: "The event or project, the number of teams and the help you need", event: true },
  judging: { label: "Judging", details: "The theme, the number of teams and how you score them", event: true },
  general: { label: "Something else", details: "Your question or idea", event: false },
} as const;
export type EnquiryKind = keyof typeof ENQUIRIES;
export const KINDS = Object.keys(ENQUIRIES) as EnquiryKind[];
/** Only a known kind is accepted, so a link can never put its own words in the form. */
export const kindOf = (v: string | null | undefined): EnquiryKind | undefined => KINDS.find((k) => k === v);
